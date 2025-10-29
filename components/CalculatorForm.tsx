
import React, { useState } from 'react';
import type { CalculationInput, AdvancedSettings, Project } from '../types';
import { BuildingIcon, LayersIcon, ConcreteIcon, RebarIcon, WorkerIcon, CogIcon, ChevronDownIcon, BriefcaseIcon, PercentageIcon, CalculatorIcon, ArchiveBoxIcon, DocumentPlusIcon, TrashIcon, MapPinIcon } from './icons';

interface CalculatorFormProps {
  inputs: CalculationInput;
  advancedSettings: AdvancedSettings;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSettingsChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCalculate: () => void;
  // Project management props
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onNewProject: () => void;
  onSaveProject: () => void;
  onDeleteProject: () => void;
}

const InputField = ({ id, label, value, onChange, icon, placeholder, unit, type = "number" }: { id: string, label: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, icon: React.ReactNode, placeholder: string, unit: string, type?: string }) => (
  <div className="relative">
    <label htmlFor={id} className="block mb-2 text-sm font-medium text-[var(--text-secondary)]">{label}</label>
    <div className="flex items-center">
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
        {icon}
      </div>
      <input
        type={type}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        className="bg-black/20 border border-[var(--border-color)] text-[var(--text-primary)] text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pr-10 p-2.5 placeholder-gray-500"
        placeholder={placeholder}
        min={type === "number" ? "0" : undefined}
        step={type === "number" ? "any" : undefined}
      />
      {unit && <span className="absolute left-3 text-gray-400 text-sm">{unit}</span>}
    </div>
  </div>
);

const CalculatorForm: React.FC<CalculatorFormProps> = ({ 
    inputs, 
    advancedSettings, 
    onInputChange, 
    onSettingsChange, 
    onCalculate,
    projects,
    activeProjectId,
    onSelectProject,
    onNewProject,
    onSaveProject,
    onDeleteProject
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  return (
    <div className="w-full max-w-2xl bg-[var(--bg-secondary)] p-8 rounded-xl shadow-lg border border-[var(--border-color)]">

      <div className="mb-8 p-4 bg-black/20 rounded-lg border border-[var(--border-color)]">
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4 border-b border-[var(--border-color)] pb-3">مدیریت پروژه</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
          <div>
            <label htmlFor="project-select" className="block mb-2 text-sm font-medium text-[var(--text-secondary)]">بارگذاری پروژه</label>
            <select
              id="project-select"
              value={activeProjectId || ''}
              onChange={onSelectProject}
              className="bg-black/30 border border-[var(--border-color)] text-[var(--text-primary)] text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
            >
              <option value="" disabled>یک پروژه را انتخاب کنید...</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end space-x-2 space-x-reverse">
             <button type="button" onClick={onNewProject} title="پروژه جدید" className="flex items-center justify-center p-2.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"><DocumentPlusIcon className="w-5 h-5 text-gray-300" /></button>
             <button type="button" onClick={onSaveProject} title="ذخیره پروژه" className="flex items-center justify-center p-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm transition-colors"><ArchiveBoxIcon className="w-5 h-5 text-white" /></button>
             <button type="button" onClick={onDeleteProject} disabled={!activeProjectId} title="حذف پروژه" className="flex items-center justify-center p-2.5 bg-red-700 hover:bg-red-800 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"><TrashIcon className="w-5 h-5 text-gray-300" /></button>
          </div>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); onCalculate(); }}>
        <fieldset className="mb-6">
          <legend className="text-lg font-semibold text-[var(--text-primary)] mb-4 border-b border-[var(--border-color)] pb-2 w-full">اطلاعات پروژه</legend>
          <div className="space-y-6 pt-4">
            <InputField id="projectName" label="نام پروژه" value={inputs.projectName} onChange={onInputChange} icon={<BriefcaseIcon className="w-5 h-5 text-gray-400" />} placeholder="مثلا: پروژه مسکونی الهیه" unit="" type="text" />
            <InputField id="projectAddress" label="آدرس پروژه" value={inputs.projectAddress} onChange={onInputChange} icon={<MapPinIcon className="w-5 h-5 text-gray-400" />} placeholder="مثلا: تهران، خیابان فرشته، ..." unit="" type="text" />
            <div className="grid grid-cols-2 gap-6">
              <InputField id="area" label="متراژ کل بنا" value={inputs.area} onChange={onInputChange} icon={<BuildingIcon className="w-5 h-5 text-gray-400" />} placeholder="500" unit="m²" />
              <InputField id="floorCount" label="تعداد طبقات" value={inputs.floorCount} onChange={onInputChange} icon={<LayersIcon className="w-5 h-5 text-gray-400" />} placeholder="4" unit="طبقه"/>
            </div>
          </div>
        </fieldset>

        <fieldset className="mb-6">
          <legend className="text-lg font-semibold text-[var(--text-primary)] mb-4 border-b border-[var(--border-color)] pb-2 w-full">هزینه‌ها</legend>
          <div className="grid md:grid-cols-2 gap-6 pt-4">
            <InputField id="unitCostConcrete" label="قیمت هر متر مکعب بتن" value={inputs.unitCostConcrete} onChange={onInputChange} icon={<ConcreteIcon className="w-5 h-5 text-gray-400" />} placeholder="3,000,000" unit="تومان" />
            <InputField id="unitCostRebar" label="قیمت هر کیلوگرم میلگرد" value={inputs.unitCostRebar} onChange={onInputChange} icon={<RebarIcon className="w-5 h-5 text-gray-400" />} placeholder="25,000" unit="تومان" />
            <InputField id="unitCostLabor" label="دستمزد اجرا (هر متر مربع)" value={inputs.unitCostLabor} onChange={onInputChange} icon={<WorkerIcon className="w-5 h-5 text-gray-400" />} placeholder="1,200,000" unit="تومان" />
            <InputField id="overheadCost" label="هزینه‌های جانبی" value={inputs.overheadCost} onChange={onInputChange} icon={<CalculatorIcon className="w-5 h-5 text-gray-400" />} placeholder="50,000,000" unit="تومان" />
            <div className="md:col-span-2">
                <InputField id="contractorFeePercent" label="درصد حق‌الزحمه پیمانکاری" value={inputs.contractorFeePercent} onChange={onInputChange} icon={<PercentageIcon className="w-5 h-5 text-gray-400" />} placeholder="15" unit="%" />
            </div>
          </div>
        </fieldset>
        
        <div className="mt-6">
          <button type="button" onClick={() => setShowAdvanced(!showAdvanced)} className="flex items-center text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-200" aria-expanded={showAdvanced}>
            <CogIcon className="w-5 h-5 ml-2" />
            تنظیمات پیشرفته محاسبه
            <ChevronDownIcon className={`w-5 h-5 mr-1 transition-transform duration-300 ${showAdvanced ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showAdvanced && (
          <div className="mt-4 p-4 bg-black/20 rounded-lg border border-[var(--border-color)] animate-fade-in">
              <h3 className="text-md font-semibold text-gray-200 mb-4">پارامترهای مهندسی سازه</h3>
              <div className="grid md:grid-cols-2 gap-6">
                  <InputField id="concretePerSqm" label="حجم بتن مصرفی" value={advancedSettings.concretePerSqm} onChange={onSettingsChange} icon={<ConcreteIcon className="w-5 h-5 text-gray-400" />} placeholder="0.45" unit="m³/m²" />
                  <InputField id="rebarPerSqm" label="وزن میلگرد مصرفی" value={advancedSettings.rebarPerSqm} onChange={onSettingsChange} icon={<RebarIcon className="w-5 h-5 text-gray-400" />} placeholder="50" unit="kg/m²" />
              </div>
          </div>
        )}

        <button
          type="submit"
          className="w-full mt-8 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] focus:ring-4 focus:outline-none focus:ring-blue-800 text-white font-bold rounded-lg text-lg px-5 py-3 text-center transition-colors duration-200"
        >
          محاسبه و برآورد هزینه
        </button>
      </form>
    </div>
  );
};

export default CalculatorForm;