
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import type { CalculationInput, CalculationResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function formatNumber(num: number): string {
  return num.toLocaleString('fa-IR');
}

export async function getCostAnalysis(inputs: CalculationInput, results: CalculationResult): Promise<string> {
  const prompt = `
    شما "اسیری ایجنت" هستید، یک دستیار هوشمند برای پیمانکاران ساختمانی. لطفاً یک تحلیل مالی و مدیریتی برای پروژه زیر ارائه دهید. مخاطب شما یک پیمانکار حرفه‌ای است، پس تحلیل خود را دقیق و کاربردی ارائه کنید. پاسخ به زبان فارسی و با فرمت Markdown باشد.

    **اطلاعات پروژه:**
    - نام پروژه: ${inputs.projectName || 'بدون نام'}
    - متراژ کل بنا: ${formatNumber(Number(inputs.area))} متر مربع
    - تعداد طبقات: ${formatNumber(Number(inputs.floorCount))}
    - قیمت هر متر مکعب بتن: ${formatNumber(Number(inputs.unitCostConcrete))} تومان
    - قیمت هر کیلوگرم میلگرد: ${formatNumber(Number(inputs.unitCostRebar))} تومان
    - هزینه اجرای هر متر مربع: ${formatNumber(Number(inputs.unitCostLabor))} تومان
    - هزینه‌های جانبی (پیش‌بینی نشده): ${formatNumber(Number(inputs.overheadCost))} تومان
    - درصد حق‌الزحمه پیمانکاری: ${formatNumber(Number(inputs.contractorFeePercent))}%

    **خلاصه مالی پروژه:**
    - هزینه کل مصالح و اجرا (هزینه مستقیم): ${formatNumber(results.directCosts)} تومان
    - جمع هزینه‌ها قبل از سود پیمانکار: ${formatNumber(results.subtotalCost)} تومان
    - مبلغ حق‌الزحمه پیمانکاری: ${formatNumber(results.contractorFeeAmount)} تومان
    - **هزینه نهایی پروژه برای کارفرما: ${formatNumber(results.totalCost)} تومان**

    **وظیفه شما:**
    1.  **تحلیل سودآوری:** با توجه به درصد پیمانکاری و هزینه‌ها، سودآوری این پروژه را چگونه ارزیابی می‌کنید؟ آیا حاشیه سود امنی وجود دارد؟
    2.  **تحلیل ریسک:** بزرگترین ریسک‌های مالی در این پروژه (بر اساس توزیع هزینه‌ها) کدامند؟ (مثلا نوسان قیمت میلگرد)
    3.  **پیشنهادات مدیریتی:** سه پیشنهاد مشخص برای مدیریت بهتر این پروژه ارائه دهید. این پیشنهادات می‌تواند در مورد کنترل هزینه‌ها، مدیریت زمان، یا مذاکره با تامین‌کنندگان باشد.
    4.  **نکته برای کارفرما:** یک نکته کلیدی که پیمانکار می‌تواند برای توجیه هزینه نهایی به کارفرما ارائه دهد، چیست؟
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "خطا در برقراری ارتباط با سرویس هوش مصنوعی. لطفاً دوباره تلاش کنید.";
  }
}

export async function getLocationAnalysis(address: string, question: string): Promise<GenerateContentResponse> {
  const prompt = `به عنوان "اسیری ایجنت" و دستیار یک پیمانکار، با توجه به آدرس پروژه در "${address}"، به این سوال پاسخ دقیق و کاربردی بده: "${question}"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });
    return response;
  } catch (error) {
    console.error("Error calling Gemini Maps Grounding API:", error);
    throw new Error("Failed to get location analysis.");
  }
}


export async function editImageWithPrompt(base64ImageData: string, mimeType: string, prompt: string): Promise<string> {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64ImageData,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: prompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return part.inlineData.data;
            }
        }
        throw new Error("No image data found in response.");

    } catch (error) {
        console.error("Error calling Gemini Image Editing API:", error);
        throw new Error("Failed to edit image. Please check your prompt and try again.");
    }
}