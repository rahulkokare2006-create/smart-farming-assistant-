export type Screen = 'login' | 'intro' | 'transition' | 'dashboard';
export type NavView = 'overview' | 'risk' | 'scan' | 'alerts' | 'nodes' | 'analytics' | 'settings';
export type RiskTier = 'LOW' | 'MODERATE' | 'BUILDING' | 'HIGH' | 'CRITICAL';
export type IrrigationStatus = 'recommended' | 'sufficient' | 'unavailable' | 'withheld';
export type NodeStatus = 'online' | 'offline';
export type AlertPriority = 'info' | 'attention' | 'high';
export type VisionResult = 'symptoms' | 'no-symptoms' | 'poor-image' | 'unavailable';
export type DemoScenario = 'normal' | 'building' | 'high' | 'symptomsHigh' | 'sensorFailure' | 'poorImage';

export interface User {
  name: string;
}

export interface WeatherComparison {
  apiTemp: number; // live regional weather API temperature (e.g. 29.1°C)
  apiHumidity: number;
  locationName: string; // e.g. "Pune District, Maharashtra"
  latitude?: number;    // e.g. 18.5204
  longitude?: number;   // e.g. 73.8567
  stationName?: string; // e.g. "IMD Regional Weather Station"
  varianceTemp: number; // field micro-climate variance (e.g. -0.7°C)
}

export interface RainForecastData {
  rainProbability6h: number; // 0-100%
  nextRainWindow: string; // e.g. "Tomorrow ~2:00 PM (85% prob)"
  barometerTrend: 'falling' | 'stable' | 'rising';
}

export interface SensorData {
  temperature: number; // -99 = unavailable
  humidity: number;    // -99 = unavailable
  soilMoisture: number; // -1 = unavailable
  rain: boolean;
  wetnessRisk: number; // derived proxy from temp+humidity (0-100)
  timestamp: Date;
  weatherApi?: WeatherComparison;
  rainForecast?: RainForecastData;
  raw?: Record<string, any>;
}

export interface DiseaseRiskData {
  tier: RiskTier;
  wetnessHours: number;
  meanTemp: number;
  dsv: number;
  accumulatedDsv: number;
  timestamp: Date;
}

export interface IrrigationData {
  status: IrrigationStatus;
  reason: string;
  hoursBelow: number;
  soilThreshold: number;
}

export interface SensorHealth {
  temperature: NodeStatus;
  humidity: NodeStatus;
  soilMoisture: NodeStatus;
  rain: NodeStatus;
}

export interface NodeData {
  id: string;
  name: string;
  type: 'raspberry-pi' | 'esp32';
  status: NodeStatus;
  battery?: 'good' | 'low' | 'critical';
  sensors?: SensorHealth;
  lastSeen?: Date;
}

export interface AlertData {
  id: string;
  type: string;
  priority: AlertPriority;
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface HistoryPoint {
  date: string;
  temperature: number;
  humidity: number;
  soilMoisture: number;
  dsv: number;
  risk: RiskTier;
}

export interface ScenarioData {
  label: string;
  description: string;
  sensors: SensorData;
  risk: DiseaseRiskData;
  irrigation: IrrigationData;
  visionResult?: VisionResult;
  visionConfidence?: 'high' | 'medium' | 'low';
}

export type CropType = 'tomato' | 'potato' | 'grape' | 'apple' | 'maize';

export interface CropPlot {
  id: string;
  name: string;
  cropType: CropType;
  diseaseModel: string;
  icon: string;
  growthStage: string;
  createdDate: string;
  selected: boolean;
}

export interface WeeklyReport {
  weekLabel: string;
  avgTemp: number;
  avgHumidity: number;
  totalRainfallMm: number;
  wetnessHoursTotal: number;
  maxDsv: number;
  diseaseRiskEvents: number;
  irrigationCyclesRun: number;
  healthGrade: 'A+' | 'A' | 'B' | 'C' | 'D';
}

export interface MonthlyReport {
  monthLabel: string;
  avgTemp: number;
  avgHumidity: number;
  totalRainfallMm: number;
  highRiskDays: number;
  scansPerformed: number;
  healthyScanPercent: number;
  yieldEstimateKg: number;
}

export type Language = 'en' | 'hi' | 'kn' | 'mr';

export interface FarmSettings {
  farmName: string;
  crop: string;
  cropType: CropType;
  growthStage: string;
  hubAddress: string;
  riskAlerts: boolean;
  irrigationAlerts: boolean;
  nodeAlerts: boolean;
  theme: 'light' | 'dark';
  scenario: DemoScenario;
  cropPlots?: CropPlot[];
  selectedCropTypes?: CropType[];
  language?: Language;
  locationName?: string;
  locationCoords?: string;
}

