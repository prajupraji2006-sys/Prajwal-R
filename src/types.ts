export type RiskLevel = 'healthy' | 'warning' | 'critical';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface MedicineItem {
  id: string;
  name: string;
  category: 'Antibiotics' | 'Analgesics' | 'IV & Hydration' | 'Chronic Care' | 'Emergency & Critical' | 'Antimalarial' | 'Essential Nutrition';
  dosageForm: string;
  unit: string;
  standardDailyRatePer100Patients: number;
  criticality: 'Essential' | 'Vital' | 'Desirable';
}

export interface MedicineStock {
  medicineId: string;
  name: string;
  category: string;
  unit: string;
  currentStock: number;
  dailyConsumption: number;
  safetyStock: number;
  daysRemaining: number;
  predictedDemand7d: number;
  predictedDemand14d: number;
  predictedDemand30d: number;
  stockOutProbability: number; // percentage e.g. 91
  risk: RiskLevel;
  batchNo: string;
  expiryDate: string;
  leadTimeDays: number;
}

export interface WorkforceRole {
  present: number;
  required: number;
  sanctioned: number;
}

export interface WorkforceData {
  doctors: WorkforceRole;
  nurses: WorkforceRole;
  pharmacists: WorkforceRole;
  labTechnicians: WorkforceRole;
  overallAttendancePct: number;
}

export interface BedCapacity {
  total: number;
  occupied: number;
  available: number;
  icuBeds: number;
  icuOccupied: number;
  emergencyBeds: number;
  emergencyOccupied: number;
  occupancyRate: number; // percentage
  predictedOccupancy7d: number; // percentage
  predictedOccupancy14d: number; // percentage
}

export interface PHC {
  id: string;
  name: string;
  code: string;
  district: string;
  state: string;
  populationServed: number;
  coordinates: Coordinates;
  patientCountToday: number;
  patientCountYesterday: number;
  historicalFootfall30d: number[];
  predictedFootfall30d: number[];
  bedCapacity: BedCapacity;
  workforce: WorkforceData;
  medicines: Record<string, MedicineStock>;
  medicineHealthScore: number; // 0 - 100
  aiHealthScore: number; // 0 - 100
  riskLevel: RiskLevel;
  activeSurgeNotice?: string;
  distanceFromDistrictHubKm: number;
}

export type AlertCategory =
  | 'medicine_stockout'
  | 'stock_out'
  | 'bed_capacity'
  | 'patient_surge'
  | 'workforce_shortage'
  | 'supply_delay'
  | 'emergency'
  | 'resource_imbalance';

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface Alert {
  id: string;
  phcId: string;
  phcName: string;
  district: string;
  state: string;
  category: AlertCategory;
  severity: AlertSeverity;
  problem: string;
  prediction: string;
  probability: number;
  expectedTime: string;
  rootCause: string;
  recommendedAction: string;
  timestamp: string;
  status: 'active' | 'dismissed' | 'resolved';
  relatedMedicineId?: string;
  redistributionId?: string;
}

export interface RedistributionPlan {
  id: string;
  sourcePhcId: string;
  sourcePhcName: string;
  sourceDistrict: string;
  destPhcId: string;
  destPhcName: string;
  destDistrict: string;
  resourceType: 'medicine' | 'bed' | 'workforce';
  resourceId: string;
  resourceName: string;
  quantity: number;
  unit: string;
  distanceKm: number;
  estimatedDeliveryMinutes: number;
  currentSourceStock: number;
  destinationDemand: number;
  predictedShortage: number;
  riskBefore: number; // percentage e.g. 91
  riskAfter: number; // percentage e.g. 12
  aiConfidence: number; // percentage e.g. 94
  priorityScore: number; // calculated heuristic score 0 - 100
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'in_transit' | 'delivered';
  createdAt: string;
  sourceSafetyStockAfter: number;
}

export interface FederatedNode {
  countryId: string;
  countryName: string;
  flag: string;
  flagEmoji: string;
  dataVolumeRecords: number;
  recordsTrained: number;
  facilitiesCount: number;
  modelVersion: string;
  localAccuracy: number; // e.g. 86.4
  trainingStatus: 'idle' | 'training' | 'uploading_weights' | 'synced';
  lastRoundTimestamp: string;
  contributionWeight: number; // e.g. 0.28
  localEpochs: number;
  activeFeaturesCount: number;
  latencyMs: number;
  privacyEpsilon: number;
}

export interface FederatedTrainingRound {
  roundNumber: number;
  globalAccuracy: number;
  accuracyDelta: number;
  aggregationStatus: 'completed' | 'in_progress' | 'ready';
  timestamp: string;
  participants: string[];
  loss: number;
  convergenceRate: number;
  privacyBudgetEpsilon: number;
  insights: string;
}

export interface EmergencyState {
  active: boolean;
  type: 'dengue_outbreak' | 'cyclone_flooding' | 'acute_respiratory_surge' | 'cholera_cluster';
  name: string;
  description: string;
  startedAt?: string;
  affectedDistricts: string[];
  affectedPhcsCount: number;
  surgeMultiplier: number;
  additionalBedsNeeded: number;
  personnelShortageEstimate: number;
  actionPlan: string[];
}

export type ActiveTab =
  | 'command_center'
  | 'phc_network'
  | 'phc_detail'
  | 'medicine_intelligence'
  | 'demand_forecast'
  | 'risk_alerts'
  | 'redistribution'
  | 'beds_capacity'
  | 'workforce'
  | 'emergency_mode'
  | 'federated_ai'
  | 'arogya_copilot'
  | 'maps_grounding'
  | 'search_grounding'
  | 'veo_studio'
  | 'cloud_database';

export interface CopilotMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  text: string;
  finding?: string;
  evidence?: string;
  risk?: string;
  recommendedAction?: string;
  relatedPhcId?: string;
  relatedMedicineId?: string;
  suggestedFollowUps?: string[];
}
