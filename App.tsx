import React, { useState, useEffect } from 'react';
import CalculatorForm from './components/CalculatorForm';
import ResultsDisplay from './components/ResultsDisplay';
import { getCostAnalysis, getLocationAnalysis } from './services/geminiService';
import type { CalculationInput, CalculationResult, AdvancedSettings, Project } from './types';
import { BriefcaseIcon, MapPinIcon, PhotoIcon, SparklesIcon } from './components/icons';
import ImageEditor from './components/ImageEditor';
import MarkdownRenderer from './components/MarkdownRenderer';

const DEFAULT_INPUTS: CalculationInput = {
    projectName: '',
    projectAddress: '',
    area: '',
    floorCount: '',
    unitCostConcrete: '',
    unitCostRebar: '',
    unitCostLabor: '',
    contractorFeePercent: '15',
    overheadCost: '',
};

const DEFAULT_SETTINGS: AdvancedSettings = {
    concretePerSqm: '0.45',
    rebarPerSqm: '50',
};

type View = 'estimator' | 'imageEditor';

// FIX: Used React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
const navItems: { id: View; label: string; icon: React.ReactElement }[] = [
    { id: 'estimator', label: 'برآورد هزینه', icon: <BriefcaseIcon className="w-5 h-5" /> },
    { id: 'imageEditor', label: 'ویرایشگر تصویر', icon: <PhotoIcon className="w-5 h-5" /> }
];


const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('estimator');
  
  // Project Management State
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  // State for the currently active data in forms
  const [inputs, setInputs] = useState<CalculationInput>(DEFAULT_INPUTS);
  const [advancedSettings, setAdvancedSettings] = useState<AdvancedSettings>(DEFAULT_SETTINGS);
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [geminiAnalysis, setGeminiAnalysis] = useState<string>('');
  
  // Maps Grounding State
  const [mapsQuery, setMapsQuery] = useState<string>('نزدیکترین تامین کنندگان مصالح کدامند؟');
  const [mapsAnalysis, setMapsAnalysis] = useState<string>('');
  const [mapsGroundingSources, setMapsGroundingSources] = useState<any[]>([]);
  const [isLoadingMapsAnalysis, setIsLoadingMapsAnalysis] = useState<boolean>(false);

  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Load projects from localStorage on initial render
  useEffect(() => {
    try {
      const savedProjects = localStorage.getItem('asiriAgentProjects');
      if (savedProjects) {
        setProjects(JSON.parse(savedProjects));
      }
    } catch (error) {
      console.error("Failed to load projects from localStorage", error);
    }
  }, []);

  // Save projects to localStorage whenever the list changes
  useEffect(() => {
    // Debounce saving to avoid excessive writes
    const handler = setTimeout(() => {
      localStorage.setItem('asiriAgentProjects', JSON.stringify(projects));
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [projects]);


  const loadProjectData = (project: Project | null) => {
    if (project) {
        setInputs(project.inputs);
        setAdvancedSettings(project.advancedSettings);
        setResults(project.results);
        setGeminiAnalysis(project.geminiAnalysis);
        setMapsAnalysis(project.mapsAnalysis || '');
        setMapsGroundingSources(project.mapsGroundingSources || []);
        setActiveProjectId(project.id);
    } else {
        // Reset to default state for a new project
        setInputs(DEFAULT_INPUTS);
        setAdvancedSettings(DEFAULT_SETTINGS);
        setResults(null);
        setGeminiAnalysis('');
        setMapsAnalysis('');
        setMapsGroundingSources([]);
        setActiveProjectId(null);
    }
  };

  const handleNewProject = () => {
    loadProjectData(null);
  };
  
  const handleSelectProject = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const projectId = e.target.value;
    const projectToLoad = projects.find(p => p.id === projectId);
    if (projectToLoad) {
      loadProjectData(projectToLoad);
    }
  };

  const handleSaveProject = () => {
    if (!inputs.projectName.trim()) {
      setError("لطفاً نام پروژه را برای ذخیره‌سازی وارد کنید.");
      return;
    }
    setError('');
    
    const currentProjectData = {
      name: inputs.projectName.trim(),
      inputs,
      advancedSettings,
      results,
      geminiAnalysis,
      mapsAnalysis,
      mapsGroundingSources
    };
    
    const existingProject = projects.find(p => p.id === activeProjectId);

    if (existingProject) {
      setProjects(prevProjects => 
        prevProjects.map(p => 
          p.id === activeProjectId ? { ...currentProjectData, id: p.id } : p
        )
      );
    } else {
      const newProject: Project = { ...currentProjectData, id: Date.now().toString() };
      setProjects(prevProjects => [...prevProjects, newProject]);
      setActiveProjectId(newProject.id);
    }
  };

  const handleDeleteProject = () => {
    if (!activeProjectId) return;
    
    if (window.confirm(`آیا از حذف پروژه "${inputs.projectName}" اطمینان دارید؟ این عمل قابل بازگشت نیست.`)) {
      setProjects(prevProjects => prevProjects.filter(p => p.id !== activeProjectId));
      handleNewProject(); // Reset form after deleting
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
  };

  const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAdvancedSettings(prev => ({...prev, [name]: value}));
  }

  const handleCalculate = () => {
    const { area, unitCostConcrete, unitCostRebar, unitCostLabor, overheadCost, contractorFeePercent } = inputs;
    const { concretePerSqm, rebarPerSqm } = advancedSettings;

    const numArea = parseFloat(area) || 0;
    const numUnitCostConcrete = parseFloat(unitCostConcrete) || 0;
    const numUnitCostRebar = parseFloat(unitCostRebar) || 0;
    const numUnitCostLabor = parseFloat(unitCostLabor) || 0;
    const numOverheadCost = parseFloat(overheadCost) || 0;
    const numContractorFeePercent = parseFloat(contractorFeePercent) || 0;
    const numConcretePerSqm = parseFloat(concretePerSqm) || 0;
    const numRebarPerSqm = parseFloat(rebarPerSqm) || 0;

    if (numArea <= 0) {
      setError('لطفاً متراژ پروژه را به درستی وارد کنید.');
      setResults(null);
      return;
    }

    const totalConcreteCost = (numArea * numConcretePerSqm) * numUnitCostConcrete;
    const totalRebarCost = (numArea * numRebarPerSqm) * numUnitCostRebar;
    const totalLaborCost = numArea * numUnitCostLabor;
    
    const directCosts = totalConcreteCost + totalRebarCost + totalLaborCost;
    const subtotalCost = directCosts + numOverheadCost;
    const contractorFeeAmount = subtotalCost * (numContractorFeePercent / 100);
    const totalCost = subtotalCost + contractorFeeAmount;

    setResults({
      totalConcreteCost,
      totalRebarCost,
      totalLaborCost,
      directCosts,
      overheadCost: numOverheadCost,
      subtotalCost,
      contractorFeeAmount,
      totalCost
    });
    setGeminiAnalysis('');
    setMapsAnalysis('');
    setMapsGroundingSources([]);
    setError('');
  };
  
  const handleGetAnalysis = async () => {
      if (!results) return;
      setIsLoadingAnalysis(true);
      setGeminiAnalysis('');
      setError('');
      try {
          const analysis = await getCostAnalysis(inputs, results);
          setGeminiAnalysis(analysis);
      } catch (e) {
          setError('خطا در دریافت تحلیل. لطفاً دوباره تلاش کنید.');
      } finally {
          setIsLoadingAnalysis(false);
      }
  };

  const handleGetLocationAnalysis = async () => {
    if (!inputs.projectAddress || !mapsQuery) return;
    setIsLoadingMapsAnalysis(true);
    setMapsAnalysis('');
    setMapsGroundingSources([]);
    setError('');
    try {
      const response = await getLocationAnalysis(inputs.projectAddress, mapsQuery);
      const analysisText = response.text;
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      setMapsAnalysis(analysisText);
      setMapsGroundingSources(sources);
    } catch (e) {
      setError('خطا در دریافت تحلیل مکانی. لطفاً دوباره تلاش کنید.');
    } finally {
      setIsLoadingMapsAnalysis(false);
    }
  };

  useEffect(() => {
    if (!activeProjectId) return;
    handleSaveProject();
  }, [geminiAnalysis, mapsAnalysis, mapsGroundingSources]);


  return (
    <div className="min-h-screen text-[var(--text-primary)] flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-5xl text-center my-8 border-b border-[var(--border-color)] pb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--text-primary)]">
          Asiri Agent | اسیری ایجنت
        </h1>
        <p className="mt-3 text-md text-[var(--text-secondary)] max-w-2xl mx-auto">
          دستیار هوشمند شما برای مدیریت و برآورد هزینه پروژه‌های ساختمانی و ابزارهای هوشمند دیگر.
        </p>
      </header>
       <nav className="w-full max-w-5xl flex justify-center mb-8 border-b border-[var(--border-color)]">
          {navItems.map((item) => (
            <button 
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`flex items-center gap-2 px-6 py-3 text-md font-semibold transition-colors border-b-2 ${activeView === item.id ? 'text-[var(--accent-primary)] border-[var(--accent-primary)]' : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'}`}
            >
                {item.icon}
                <span>{item.label}</span>
            </button>
          ))}
      </nav>

      <main className="w-full max-w-5xl flex flex-col items-center">
        {activeView === 'estimator' && (
          <div className="w-full animate-fade-in">
            {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-6 w-full text-center">{error}</div>}
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 lg:gap-8 items-start">
                <div className="lg:sticky lg:top-8">
                    <CalculatorForm 
                        inputs={inputs}
                        onInputChange={handleInputChange}
                        onCalculate={handleCalculate}
                        advancedSettings={advancedSettings}
                        onSettingsChange={handleSettingsChange}
                        projects={projects}
                        activeProjectId={activeProjectId}
                        onSelectProject={handleSelectProject}
                        onNewProject={handleNewProject}
                        onSaveProject={handleSaveProject}
                        onDeleteProject={handleDeleteProject}
                    />
                </div>
                
                <div className="w-full flex flex-col items-center mt-8 lg:mt-0 space-y-8">
                    {results && (
                        <div className="animate-fade-in w-full">
                            <ResultsDisplay 
                                results={results} 
                                projectAddress={inputs.projectAddress}
                                onGetAnalysis={handleGetAnalysis} 
                                isLoadingAnalysis={isLoadingAnalysis}
                                mapsQuery={mapsQuery}
                                onMapsQueryChange={(e) => setMapsQuery(e.target.value)}
                                onGetLocationAnalysis={handleGetLocationAnalysis}
                                isLoadingMapsAnalysis={isLoadingMapsAnalysis}
                            />
                        </div>
                    )}
                    
                    {geminiAnalysis && (
                        <div className="w-full max-w-2xl bg-[var(--bg-secondary)] p-8 rounded-xl shadow-lg border border-[var(--border-color)] animate-fade-in">
                            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center">
                                <SparklesIcon className="h-6 w-6 ml-2 text-purple-400" />
                                تحلیل و پیشنهادات اسیری ایجنت
                            </h3>
                           <MarkdownRenderer content={geminiAnalysis} />
                        </div>
                    )}

                    {mapsAnalysis && (
                        <div className="w-full max-w-2xl bg-[var(--bg-secondary)] p-8 rounded-xl shadow-lg border border-[var(--border-color)] animate-fade-in">
                           <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center">
                               <MapPinIcon className="h-6 w-6 ml-2 text-green-400" />
                               تحلیل مکانی پروژه
                           </h3>
                           <MarkdownRenderer content={mapsAnalysis} />
                           {mapsGroundingSources.length > 0 && (
                               <div className="mt-6 border-t border-[var(--border-color)] pt-4">
                                   <h4 className="font-semibold text-md text-[var(--text-secondary)] mb-3">منابع (گوگل مپ)</h4>
                                   <ul className="space-y-2">
                                       {mapsGroundingSources.map((chunk, index) => (
                                          chunk.maps && (
                                              <li key={index}>
                                                  <a href={chunk.maps.uri} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 hover:text-blue-300 hover:underline transition-colors">
                                                      {chunk.maps.title}
                                                  </a>
                                              </li>
                                          )
                                       ))}
                                   </ul>
                               </div>
                           )}
                        </div>
                    )}
                </div>
            </div>
          </div>
        )}

        {activeView === 'imageEditor' && (
          <ImageEditor />
        )}
      </main>
      
      <footer className="w-full max-w-5xl text-center text-gray-500 mt-16 mb-4 border-t border-[var(--border-color)] pt-6">
        <p>طراحی شده برای پیمانکاران حرفه‌ای.</p>
      </footer>
    </div>
  );
};

export default App;