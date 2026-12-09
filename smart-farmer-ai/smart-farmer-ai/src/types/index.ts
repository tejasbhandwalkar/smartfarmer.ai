export type Language = 'mr' | 'hi' | 'en';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  farm_name: string;
  total_acres: number;
  language_preference: Language;
  phone_number?: string;
  created_at?: string;
}

export interface Farm {
  id: string;
  user_id?: string;
  name: string;
  total_acres: number;
  location?: string;
  district?: string;
  state?: string;
  has_plots?: boolean;
  soil_types?: SoilType[];
  irrigation_sources?: ('canal' | 'pump')[];
  main_crops?: CropType[];
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export type SoilType = 'black' | 'red' | 'alluvial' | 'loamy';
export type PlotStatus = 'cultivated' | 'fallow' | 'preparing';

export interface Plot {
  id: string;
  farm_id?: string;
  name: string;
  area_acres: number;
  soil_type: SoilType;
  status: PlotStatus;
  current_crop?: string;
  notes?: string;
  created_at?: string;
}

export type CropType = 'sugarcane' | 'wheat' | 'onion' | 'other';
export type GrowthStage = 'germination' | 'vegetative' | 'flowering' | 'maturity' | 'harvesting';

export interface Crop {
  id: string;
  farm_id?: string;
  plot_id: string;
  plot_name?: string;
  crop_type: CropType;
  crop_name: string;
  variety: string;
  seed_source?: string;
  seed_quantity?: number;
  seed_cost?: number;
  quality_grade?: string;
  sowing_date: string;
  expected_harvest_date: string;
  actual_harvest_date?: string;
  growth_stage: GrowthStage;
  target_yield: number;
  actual_yield?: number;
  unit: string;
  notes?: string;
  created_at?: string;
}

export interface FertilizerRecord {
  id: string;
  crop_id: string;
  crop_name?: string;
  fertilizer_name: string;
  quantity_used: number;
  unit: string;
  application_date: string;
  cost: number;
}

export interface Worker {
  id: string;
  name: string;
  phone: string;
  daily_wage: number;
  join_date: string;
  is_active: boolean;
  notes?: string;
  // Computed helpers:
  total_days_worked?: number;
  total_earned?: number;
  total_advances?: number;
  total_payouts?: number;
  net_payable?: number;
}

export type AttendanceStatus = 'present' | 'absent' | 'half_day';

export interface WorkerAttendance {
  id: string;
  worker_id: string;
  date: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface WorkerAdvance {
  id: string;
  worker_id: string;
  date: string;
  amount: number;
  reason?: string;
}

export interface WorkerPayout {
  id: string;
  worker_id: string;
  date: string;
  amount: number;
  payment_method: 'cash' | 'upi' | 'bank_transfer';
  notes?: string;
}

export type Priority = 'urgent' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface DailyTask {
  id: string;
  title: string;
  description?: string;
  plot_id?: string;
  plot_name?: string;
  assigned_worker_ids: string[];
  priority: Priority;
  status: TaskStatus;
  due_date: string;
  created_at?: string;
}

export interface CanalSchedule {
  id: string;
  expected_date: string;
  actual_date?: string;
  status: 'scheduled' | 'running' | 'stopped';
  discharge_cusec?: number;
  notes?: string;
}

export interface IrrigationLog {
  id: string;
  plot_id: string;
  plot_name?: string;
  source: 'canal' | 'pump';
  date: string;
  start_time?: string;
  end_time?: string;
  duration_hours: number;
  energy_type?: 'electric' | 'diesel';
  fuel_liters?: number;
  electricity_units?: number;
  fuel_cost?: number;
  notes?: string;
}

export type FinanceType = 'income' | 'expense';

export interface FinanceItem {
  id: string;
  type: FinanceType;
  category: string;
  amount: number;
  date: string;
  crop_id?: string;
  crop_name?: string;
  plot_id?: string;
  plot_name?: string;
  payment_mode: 'cash' | 'bank_upi' | 'cheque';
  receipt_url?: string;
  notes?: string;
}

export interface Expense {
  id: string;
  user_id?: string;
  farm_id?: string;
  category: string;
  amount: number;
  date: string;
  crop_id?: string;
  crop_name?: string;
  plot_id?: string;
  payment_mode: 'cash' | 'bank_upi' | 'cheque';
  receipt_url?: string;
  notes?: string;
  created_at?: string;
}

export interface Income {
  id: string;
  user_id?: string;
  farm_id?: string;
  category: string;
  amount: number;
  date: string;
  crop_id?: string;
  crop_name?: string;
  plot_id?: string;
  payment_mode: 'cash' | 'bank_upi' | 'cheque';
  notes?: string;
  created_at?: string;
}

export type InventoryCategory = 'fertilizer' | 'seed' | 'pesticide' | 'fuel' | 'tools' | 'other';

export interface InventoryItem {
  id: string;
  user_id?: string;
  farm_id?: string;
  item_name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string;
  cost_per_unit: number;
  total_value?: number;
  min_stock_alert?: number;
  supplier?: string;
  storage_location?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FarmingActivity {
  id: string;
  user_id?: string;
  farm_id?: string;
  title: string;
  description?: string;
  activity_type?: string;
  plot_id?: string;
  plot_name?: string;
  crop_id?: string;
  crop_name?: string;
  assigned_worker_ids?: string[];
  priority: Priority;
  status: TaskStatus;
  due_date: string;
  completed_at?: string;
  created_at?: string;
}

export type MachineryCondition = 'good' | 'needs_service' | 'breakdown';

export interface MachineryItem {
  id: string;
  name: string;
  model: string;
  purchase_year: number;
  condition: MachineryCondition;
  next_service_due?: string;
  notes?: string;
}

export interface MachineryLog {
  id: string;
  machinery_id: string;
  machinery_name?: string;
  log_type: 'maintenance' | 'fuel' | 'repair';
  cost: number;
  fuel_liters?: number;
  date: string;
  notes?: string;
}

export interface CropHealthRecord {
  id: string;
  plot_id: string;
  plot_name?: string;
  crop_id: string;
  crop_name?: string;
  symptoms: string;
  diagnosis_guidance?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  image_url?: string;
  observation_date: string;
  status: 'under_observation' | 'treated' | 'resolved';
}

export interface HarvestSale {
  id: string;
  crop_id: string;
  crop_name?: string;
  plot_id?: string;
  plot_name?: string;
  harvest_date: string;
  quantity: number;
  unit: string;
  quality_grade?: string;
  storage_location?: string;
  rate_per_unit: number;
  total_amount: number;
  buyer_name: string;
  buyer_phone?: string;
  received_amount: number;
  pending_amount: number;
  payment_status: 'paid' | 'partial' | 'unpaid';
}

export interface StorageRecord {
  id: string;
  crop_id?: string;
  crop_name: string;
  storage_name: string;
  quantity: number;
  unit: string;
  quality_grade: string;
  stored_date: string;
  notes?: string;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  rainfallProbability: number;
  weatherCode: number;
  conditionText: string;
  locationName: string;
  isLive?: boolean;
  source?: string;
  unavailableReason?: string;
  forecast: {
    date: string;
    dayName: string;
    maxTemp: number;
    minTemp: number;
    rainProb: number;
    icon: string;
  }[];
}

export interface MandiPriceRecord {
  id: string;
  cropKey: string;
  cropEn: string;
  cropMr: string;
  cropHi: string;
  state: string;
  district: string;
  market: string;
  grade: string;
  unit: 'Quintal' | 'Ton';
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  updatedDate: string;
  source: string;
  isLive: boolean;
  distanceFromBaramatiKm: number;
  trend: { date: string; price: number }[];
}

export interface MarketComparisonRow {
  marketId: string;
  market: string;
  district: string;
  state: string;
  modalPrice: number;
  unit: 'Quintal' | 'Ton';
  distanceKm: number;
  transportCost: number;
  handlingCost: number;
  otherExpenses: number;
  grossValue: number;
  netRealization: number;
  updatedDate: string;
  source: string;
  isLive: boolean;
}

export type BuyerVerificationStatus = 'verified' | 'pending_kyc' | 'demo_unverified';

export interface BuyerProfile {
  id: string;
  name: string;
  organization: string;
  buyerType: string;
  verificationStatus: BuyerVerificationStatus;
  supportedCrops: string[];
  requiredQuantityQuintals: number;
  location: string;
  district: string;
  phone: string;
  notes?: string;
}

export interface FpoContribution {
  id: string;
  fpoGroupId: string;
  farmerName: string;
  village: string;
  quantityQuintals: number;
  grade: string;
  addedAt: string;
}

export interface FpoGroup {
  id: string;
  name: string;
  district: string;
  state: string;
  cropKey: string;
  cropName: string;
  targetQuantityQuintals: number;
  status: 'collecting' | 'ready_for_sale' | 'dispatched' | 'completed';
  notes?: string;
  contributions: FpoContribution[];
}

export type OrderWorkflowStatus =
  | 'request_created'
  | 'buyer_contacted'
  | 'negotiation'
  | 'order_confirmed'
  | 'produce_dispatched'
  | 'transaction_completed';

export interface MarketOrder {
  id: string;
  buyerId?: string;
  buyerName: string;
  fpoGroupId?: string;
  fpoGroupName?: string;
  cropName: string;
  quantityQuintals: number;
  agreedPricePerQuintal: number;
  transportCost: number;
  handlingCost: number;
  grossValue: number;
  netRealization: number;
  status: OrderWorkflowStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VisionDiagnosisResult {
  observations: string;
  possibleCauses: string[];
  confidence: string;
  nextSteps: string[];
  preventiveMeasures: string[];
  expertAdviceNeeded: string;
}

export interface CropIdentifyResult {
  cropKey: string;
  suggestedCropName: string;
  confidence: string;
  observations: string;
  disclaimer: string;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  images?: string[];
  vision?: VisionDiagnosisResult;
  sourceLabel?: string;
  isLiveGemini?: boolean;
}

export interface OfflineDraftItem {
  id: string;
  entity: string;
  action: 'create' | 'update' | 'delete';
  summary: string;
  createdAt: string;
}
