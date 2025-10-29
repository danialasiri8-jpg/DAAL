
import React, { useState } from 'react';
import { editImageWithPrompt } from '../services/geminiService';
import { PhotoIcon, WandSparklesIcon } from './icons';

const ImageEditor: React.FC = () => {
    const [originalImage, setOriginalImage] = useState<{ url: string; base64: string; mimeType: string; } | null>(null);
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string>('');

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = error => reject(error);
        });
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                const base64 = await fileToBase64(file);
                setOriginalImage({
                    url: URL.createObjectURL(file),
                    base64,
                    mimeType: file.type,
                });
                setError('');
                setEditedImage(null);
            } catch (err) {
                setError('خطا در خواندن فایل تصویر.');
            }
        }
    };

    const handleSubmit = async () => {
        if (!originalImage || !prompt) {
            setError('لطفا یک تصویر آپلود کرده و یک دستور ویرایش وارد کنید.');
            return;
        }

        setIsLoading(true);
        setError('');
        setEditedImage(null);

        try {
            const resultBase64 = await editImageWithPrompt(originalImage.base64, originalImage.mimeType, prompt);
            setEditedImage(`data:image/jpeg;base64,${resultBase64}`);
        } catch (err) {
            console.error(err);
            setError('خطایی در ویرایش تصویر رخ داد. لطفا دوباره تلاش کنید.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-4xl bg-[var(--bg-secondary)] p-8 rounded-xl shadow-lg border border-[var(--border-color)] animate-fade-in">
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6">ویرایشگر تصویر با هوش مصنوعی</h2>
            
            {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-6 w-full text-center">{error}</div>}

            <div className="space-y-6">
                <div>
                    <label htmlFor="image-upload" className="block mb-2 text-sm font-medium text-[var(--text-secondary)]">۱. تصویر خود را آپلود کنید</label>
                    <input id="image-upload" type="file" accept="image/*" onChange={handleImageUpload} className="block w-full text-sm text-[var(--text-secondary)] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--accent-primary)] file:text-white hover:file:bg-[var(--accent-primary-hover)]" />
                </div>

                <div>
                    <label htmlFor="prompt" className="block mb-2 text-sm font-medium text-[var(--text-secondary)]">۲. دستور ویرایش را وارد کنید</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <WandSparklesIcon className="w-5 h-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            id="prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="bg-black/20 border border-[var(--border-color)] text-[var(--text-primary)] text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pr-10 p-2.5 placeholder-gray-500"
                            placeholder="مثلا: یک فیلتر قدیمی به تصویر اضافه کن"
                        />
                    </div>
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={isLoading || !originalImage || !prompt}
                    className="w-full flex items-center justify-center bg-purple-600 hover:bg-purple-700 focus:ring-4 focus:outline-none focus:ring-purple-800 text-white font-bold rounded-lg text-md px-5 py-3 text-center transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            در حال ویرایش...
                        </>
                    ) : (
                        <>
                            {/* FIX: Replaced SparklesIcon with WandSparklesIcon which was already imported. */}
                            <WandSparklesIcon className="w-5 h-5 ml-2" />
                            ۳. ویرایش کن
                        </>
                    )}
                </button>
            </div>

            {(originalImage || editedImage || isLoading) && (
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 className="text-lg font-semibold text-[var(--text-secondary)] mb-2 text-center">تصویر اصلی</h3>
                        <div className="aspect-square w-full bg-black/20 rounded-lg border border-[var(--border-color)] flex items-center justify-center">
                            {originalImage ? (
                                <img src={originalImage.url} alt="Original" className="max-h-full max-w-full object-contain rounded-lg" />
                            ) : (
                                <PhotoIcon className="w-16 h-16 text-gray-600" />
                            )}
                        </div>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-[var(--text-secondary)] mb-2 text-center">تصویر ویرایش شده</h3>
                        <div className="aspect-square w-full bg-black/20 rounded-lg border border-[var(--border-color)] flex items-center justify-center">
                            {isLoading ? (
                                <svg className="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : editedImage ? (
                                <img src={editedImage} alt="Edited" className="max-h-full max-w-full object-contain rounded-lg" />
                            ) : (
                                <PhotoIcon className="w-16 h-16 text-gray-600" />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageEditor;
