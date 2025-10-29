
import React, { useState } from 'react';
import type { CalculationResult } from '../types';
import { SparklesIcon, MoneyIcon, RebarIcon, ConcreteIcon, WorkerIcon, CalculatorIcon, BriefcaseIcon, ClipboardDocumentListIcon, MapPinIcon } from './icons';

interface ResultsDisplayProps {
  results: CalculationResult;
  projectAddress: string;
  onGetAnalysis: () => void;
  isLoadingAnalysis: boolean;
  mapsQuery: string;
  onMapsQueryChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGetLocationAnalysis: () => void;
  isLoadingMapsAnalysis: boolean;
}

const ResultRow = ({ label, value, icon, isSubtotal = false, isTotal = false }: { label: string, value: string, icon: React.ReactNode, isSubtotal?: boolean, isTotal?: boolean }) => {
    let containerClasses = "flex items-center justify-between py-3 border-b border-[var(--border-color)]";
    let labelClasses = "text-[var(--text-secondary)]";
    let valueClasses = "font-mono text-lg text-[var(--text-primary)]";
    
    if (isSubtotal) {
        containerClasses = "flex items-center justify-between py-3 border-t border-gray-600";
        labelClasses = "text-gray-200 font-semibold";
        valueClasses = "font-mono text-lg text-yellow-400 font-semibold";
    }

    if (isTotal) {
        containerClasses = "flex items-center justify-between py-4 mt-2 border-t-2 border-[var(--accent-primary)]";
        labelClasses = "font-bold text-lg text-white";
        valueClasses = "font-mono text-xl font-bold text-[var(--accent-primary)]";
    }

    return (
        <div className={containerClasses}>
            <div className="flex items-center">
            {icon}
            <p className={`mr-4 ${labelClasses}`}>{label}</p>
            </div>
            <p className={valueClasses}>{value} <span className="text-xs text-gray-400">تومان</span></p>
        </div>
    );
};

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ 
    results, 
    projectAddress,
    onGetAnalysis, 
    isLoadingAnalysis,
    mapsQuery,
    onMapsQueryChange,
    onGetLocationAnalysis,
    isLoadingMapsAnalysis
}) => {
  const [isCopied, setIsCopied] = useState(false);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(Math.round(amount));
  };

  const handleCopy = () => {
    const text = `
برآورد مالی پروژه
--------------------
- هزینه بتن: ${formatCurrency(results.totalConcreteCost)} تومان
- هزینه میلگرد: ${formatCurrency(results.totalRebarCost)} تومان
- دستمزد و اجرا: ${formatCurrency(results.totalLaborCost)} تومان
- هزینه‌های جانبی: ${formatCurrency(results.overheadCost)} تومان
--------------------
- جمع هزینه‌ها (بدون سود): ${formatCurrency(results.subtotalCost)} تومان
- حق‌الزحمه پیمانکاری: ${formatCurrency(results.contractorFeeAmount)} تومان
--------------------
- هزینه نهایی پروژه: ${formatCurrency(results.totalCost)} تومان
    `.trim().replace(/    /g, ''); // Basic trim and indent removal
    
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }

  return (
    <div className="w-full max-w-2xl bg-[var(--bg-secondary)] p-8 rounded-xl shadow-lg border border-[var(--border-color)]">
      <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">برآورد مالی پروژه</h2>
          <button onClick={handleCopy} className="text-sm flex items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-50" disabled={isCopied}>
            <ClipboardDocumentListIcon className="w-5 h-5 ml-2"/>
            {isCopied ? 'کپی شد!' : 'کپی نتایج'}
          </button>
      </div>
      
      <ResultRow label="هزینه بتن" value={formatCurrency(results.totalConcreteCost)} icon={<ConcreteIcon className="w-6 h-6 text-gray-400" />} />
      <ResultRow label="هزینه میلگرد" value={formatCurrency(results.totalRebarCost)} icon={<RebarIcon className="w-6 h-6 text-gray-400" />} />
      <ResultRow label="دستمزد و اجرا" value={formatCurrency(results.totalLaborCost)} icon={<WorkerIcon className="w-6 h-6 text-gray-400" />} />
      <ResultRow label="هزینه‌های جانبی" value={formatCurrency(results.overheadCost)} icon={<CalculatorIcon className="w-6 h-6 text-gray-400" />} />
      
      <ResultRow label="جمع هزینه‌ها (بدون سود)" value={formatCurrency(results.subtotalCost)} icon={<MoneyIcon className="w-6 h-6 text-yellow-400" />} isSubtotal={true} />
      <ResultRow label="حق‌الزحمه پیمانکاری" value={formatCurrency(results.contractorFeeAmount)} icon={<BriefcaseIcon className="w-6 h-6 text-gray-400" />} />
      
      <ResultRow label="هزینه نهایی پروژه" value={formatCurrency(results.totalCost)} icon={<MoneyIcon className="w-7 h-7 text-[var(--accent-primary)]" />} isTotal={true} />
      
      <div className="mt-8 pt-6 border-t border-[var(--border-color)] space-y-4">
        <h3 className="text-lg font-semibold text-gray-200">تحلیل‌های هوشمند</h3>
        <button
          onClick={onGetAnalysis}
          disabled={isLoadingAnalysis}
          className="w-full flex items-center justify-center bg-purple-600 hover:bg-purple-700 focus:ring-4 focus:outline-none focus:ring-purple-800 text-white font-bold rounded-lg text-md px-5 py-3 text-center transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoadingAnalysis ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              دریافت تحلیل اسیری ایجنت...
            </>
          ) : (
            <>
              <SparklesIcon className="w-5 h-5 ml-2" />
              دریافت تحلیل مدیریتی و مالی
            </>
          )}
        </button>

        <div className="pt-4 space-y-2">
            <label htmlFor="maps-query" className="text-sm font-medium text-[var(--text-secondary)]">تحلیل مکانی (نیازمند آدرس پروژه)</label>
            <input 
              type="text"
              id="maps-query"
              value={mapsQuery}
              onChange={onMapsQueryChange}
              placeholder="سوال خود را بپرسید..."
              className="bg-black/20 border border-[var(--border-color)] text-[var(--text-primary)] text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 placeholder-gray-500"
              disabled={!projectAddress}
            />
            <button
                onClick={onGetLocationAnalysis}
                disabled={isLoadingMapsAnalysis || !projectAddress}
                className="w-full flex items-center justify-center bg-green-600 hover:bg-green-700 focus:ring-4 focus:outline-none focus:ring-green-800 text-white font-bold rounded-lg text-md px-5 py-3 text-center transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoadingMapsAnalysis ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        در حال تحلیل مکانی...
                    </>
                ) : (
                    <>
                        <MapPinIcon className="w-5 h-5 ml-2" />
                        دریافت تحلیل مکانی
                    </>
                )}
            </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsDisplay;