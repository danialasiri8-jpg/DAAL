
export interface CalculationInput {
  projectName: string;
  projectAddress: string;
  area: string;
  floorCount: string;
  unitCostConcrete: string;
  unitCostRebar: string;
  unitCostLabor: string;
  contractorFeePercent: string;
  overheadCost: string;
}

export interface AdvancedSettings {
  concretePerSqm: string;
  rebarPerSqm: string;
}

export interface CalculationResult {
  totalConcreteCost: number;
  totalRebarCost: number;
  totalLaborCost: number;
  directCosts: number; // Concrete + Rebar + Labor
  overheadCost: number;
  subtotalCost: number; // Direct Costs + Overhead
  contractorFeeAmount: number;
  totalCost: number; // Subtotal + Contractor Fee
}

export interface Project {
  id: string;
  name: string;
  inputs: CalculationInput;
  advancedSettings: AdvancedSettings;
  results: CalculationResult | null;
  geminiAnalysis: string;
  mapsAnalysis: string;
  mapsGroundingSources: any[];
}