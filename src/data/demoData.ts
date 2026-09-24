import type {
  SensorData, DiseaseRiskData, IrrigationData, NodeData,
  AlertData, HistoryPoint, ScenarioData, DemoScenario, FarmSettings,
  CropType, CropPlot, WeeklyReport, MonthlyReport
} from './types';

const now = new Date();

const baseSensors = (overrides?: Partial<SensorData>): SensorData => {
  const temp = overrides?.temperature ?? 28.4;
  const hum = overrides?.humidity ?? 72;

  return {
    temperature: temp,
    humidity: hum,
    soilMoisture: 38,
    rain: false,
    wetnessRisk: 68,
    timestamp: now,
    weatherApi: {
      apiTemp: 29.2,
      apiHumidity: 70,
      locationName: 'District Meteorological Hub (Google Weather API)',
      varianceTemp: Number((temp - 29.2).toFixed(1)),
    },
    rainForecast: {
      rainProbability6h: hum > 70 ? 25 : 10,
      nextRainWindow: hum > 70 ? 'Tomorrow ~2:30 PM (80% prob)' : 'In 3 days (~15% prob)',
      barometerTrend: hum > 70 ? 'falling' : 'stable',
    },
    ...overrides,
  };
};

const baseRisk = (overrides?: Partial<DiseaseRiskData>): DiseaseRiskData => ({
  tier: 'HIGH',
  wetnessHours: 8.5,
  meanTemp: 26.8,
  dsv: 4,
  accumulatedDsv: 18,
  timestamp: now,
  ...overrides,
});

const baseIrrigation = (overrides?: Partial<IrrigationData>): IrrigationData => ({
  status: 'recommended',
  reason: 'Soil moisture has remained below the configured stage threshold for 6 hours and no recent rainfall was detected.',
  hoursBelow: 6,
  soilThreshold: 45,
  ...overrides,
});

export const DEMO_SCENARIOS: Record<DemoScenario, ScenarioData> = {
  normal: {
    label: 'Normal Conditions',
    description: 'Sensors healthy, low disease risk, adequate soil moisture.',
    sensors: baseSensors({ temperature: 23.2, humidity: 54, soilMoisture: 56, wetnessRisk: 28 }),
    risk: baseRisk({ tier: 'LOW', wetnessHours: 1.5, meanTemp: 22.4, dsv: 1, accumulatedDsv: 3 }),
    irrigation: baseIrrigation({ status: 'sufficient', reason: 'Soil moisture is above the configured threshold. No irrigation needed at this time.', hoursBelow: 0 }),
    visionResult: 'no-symptoms',
    visionConfidence: 'high',
  },
  building: {
    label: 'Risk Building',
    description: 'Environmental conditions are trending toward disease risk.',
    sensors: baseSensors({ temperature: 26.1, humidity: 66, soilMoisture: 43, wetnessRisk: 52 }),
    risk: baseRisk({ tier: 'BUILDING', wetnessHours: 4.5, meanTemp: 24.8, dsv: 2, accumulatedDsv: 10 }),
    irrigation: baseIrrigation({ status: 'recommended', hoursBelow: 4 }),
    visionResult: 'no-symptoms',
    visionConfidence: 'high',
  },
  high: {
    label: 'High Disease Risk',
    description: 'Accumulated DSV has exceeded threshold. Conditions favor Early Blight.',
    sensors: baseSensors(),
    risk: baseRisk(),
    irrigation: baseIrrigation(),
    visionResult: 'no-symptoms',
    visionConfidence: 'high',
  },
  symptomsHigh: {
    label: 'Symptoms + High Risk',
    description: 'High priority — visible symptoms detected while conditions favor disease spread.',
    sensors: baseSensors(),
    risk: baseRisk(),
    irrigation: baseIrrigation(),
    visionResult: 'symptoms',
    visionConfidence: 'high',
  },
  sensorFailure: {
    label: 'Sensor Failure',
    description: 'Soil moisture sensor is offline. Recommendation withheld.',
    sensors: baseSensors({ soilMoisture: -1 }),
    risk: baseRisk(),
    irrigation: baseIrrigation({
      status: 'withheld',
      reason: 'Soil moisture reading is unavailable. Irrigation recommendation has been withheld until the sensor is restored.',
      hoursBelow: 0,
    }),
    visionResult: 'no-symptoms',
    visionConfidence: 'medium',
  },
  poorImage: {
    label: 'Poor Image Quality',
    description: 'Camera image insufficient for analysis.',
    sensors: baseSensors(),
    risk: baseRisk({ tier: 'BUILDING', accumulatedDsv: 9, dsv: 2 }),
    irrigation: baseIrrigation(),
    visionResult: 'poor-image',
  },
};

export const DEMO_NODES: NodeData[] = [
  {
    id: 'hub',
    name: 'Field Hub',
    type: 'raspberry-pi',
    status: 'online',
    lastSeen: now,
  },
  {
    id: 'node-01',
    name: 'Node 01',
    type: 'esp32',
    status: 'online',
    battery: 'good',
    lastSeen: now,
    sensors: {
      temperature: 'online',
      humidity: 'online',
      soilMoisture: 'online',
      rain: 'online',
    },
  },
  {
    id: 'node-02',
    name: 'Node 02',
    type: 'esp32',
    status: 'online',
    battery: 'good',
    lastSeen: new Date(now.getTime() - 1000 * 60 * 2),
    sensors: {
      temperature: 'online',
      humidity: 'online',
      soilMoisture: 'online',
      rain: 'online',
    },
  },
];

export const DEMO_ALERTS: AlertData[] = [
  {
    id: '1',
    type: 'disease-risk',
    priority: 'high',
    message: 'Disease risk is HIGH. Conditions are favorable for Early Blight development. Increase monitoring frequency and inspect your crop.',
    timestamp: new Date(now.getTime() - 1000 * 60 * 15),
    read: false,
  },
  {
    id: '2',
    type: 'irrigation',
    priority: 'attention',
    message: 'Irrigation recommended. Soil moisture has been below the configured threshold for 6 hours.',
    timestamp: new Date(now.getTime() - 1000 * 60 * 48),
    read: false,
  },
  {
    id: '3',
    type: 'dsv-building',
    priority: 'attention',
    message: 'Disease risk is building. Accumulated DSV has reached 18. Monitor field conditions closely.',
    timestamp: new Date(now.getTime() - 1000 * 60 * 130),
    read: true,
  },
  {
    id: '4',
    type: 'system',
    priority: 'info',
    message: 'Field hub connected. All sensors reporting normally. Demo mode active.',
    timestamp: new Date(now.getTime() - 1000 * 60 * 300),
    read: true,
  },
];

export function buildHistory(): HistoryPoint[] {
  const base = [
    { temp: 23.1, hum: 55, soil: 56, dsv: 1 },
    { temp: 24.8, hum: 60, soil: 52, dsv: 1 },
    { temp: 25.9, hum: 63, soil: 48, dsv: 2 },
    { temp: 26.2, hum: 68, soil: 44, dsv: 2 },
    { temp: 27.8, hum: 70, soil: 40, dsv: 3 },
    { temp: 28.1, hum: 71, soil: 38, dsv: 4 },
    { temp: 28.4, hum: 72, soil: 38, dsv: 4 },
  ];
  return base.map((d, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - i));
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      temperature: d.temp,
      humidity: d.hum,
      soilMoisture: d.soil,
      dsv: d.dsv,
      risk: d.dsv >= 4 ? 'HIGH' : d.dsv >= 2 ? 'BUILDING' : 'LOW',
    };
  });
}

export const CROP_CONFIGS: Record<CropType, { name: string; icon: string; diseaseName: string; pathogen: string; stages: string[] }> = {
  tomato: {
    name: 'Tomato',
    icon: '🍅',
    diseaseName: 'Early Blight',
    pathogen: 'Alternaria solani',
    stages: ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Harvest'],
  },
  potato: {
    name: 'Potato',
    icon: '🥔',
    diseaseName: 'Late Blight',
    pathogen: 'Phytophthora infestans',
    stages: ['Sprouting', 'Vegetative', 'Tuber Initiation', 'Tuber Bulking', 'Harvest'],
  },
  grape: {
    name: 'Grape',
    icon: '🍇',
    diseaseName: 'Downy Mildew',
    pathogen: 'Plasmopara viticola',
    stages: ['Budbreak', 'Bloom', 'Fruit Set', 'Veraison', 'Harvest'],
  },
  apple: {
    name: 'Apple',
    icon: '🍏',
    diseaseName: 'Apple Scab',
    pathogen: 'Venturia inaequalis',
    stages: ['Green Tip', 'Pink Blossom', 'Petal Fall', 'Fruit Development', 'Harvest'],
  },
  maize: {
    name: 'Maize / Corn',
    icon: '🌽',
    diseaseName: 'Northern Leaf Blight',
    pathogen: 'Exserohilum turcicum',
    stages: ['Emergence', 'Tasseling', 'Silking', 'Grain Filling', 'Harvest'],
  },
};

export const DEFAULT_CROP_PLOTS: CropPlot[] = [
  { id: 'plot-1', name: 'Field Block A — Tomato', cropType: 'tomato', diseaseModel: 'Early Blight', icon: '🍅', growthStage: 'Fruiting', createdDate: '2026-08-01', selected: true },
  { id: 'plot-2', name: 'Field Block B — Potato', cropType: 'potato', diseaseModel: 'Late Blight', icon: '🥔', growthStage: 'Tuber Bulking', createdDate: '2026-08-15', selected: true },
  { id: 'plot-3', name: 'Orchard Plot — Grape', cropType: 'grape', diseaseModel: 'Downy Mildew', icon: '🍇', growthStage: 'Veraison', createdDate: '2026-08-20', selected: true },
  { id: 'plot-4', name: 'North Block — Apple', cropType: 'apple', diseaseModel: 'Apple Scab', icon: '🍏', growthStage: 'Fruit Development', createdDate: '2026-08-25', selected: true },
  { id: 'plot-5', name: 'East Field — Maize / Corn', cropType: 'maize', diseaseModel: 'Northern Leaf Blight', icon: '🌽', growthStage: 'Grain Filling', createdDate: '2026-08-28', selected: false },
];

export const DEMO_WEEKLY_REPORTS: WeeklyReport[] = [
  { weekLabel: 'Week 1 (Aug 1–7)', avgTemp: 24.2, avgHumidity: 62, totalRainfallMm: 12.5, wetnessHoursTotal: 18.5, maxDsv: 2, diseaseRiskEvents: 0, irrigationCyclesRun: 3, healthGrade: 'A+' },
  { weekLabel: 'Week 2 (Aug 8–14)', avgTemp: 25.8, avgHumidity: 68, totalRainfallMm: 28.0, wetnessHoursTotal: 32.0, maxDsv: 3, diseaseRiskEvents: 1, irrigationCyclesRun: 2, healthGrade: 'A' },
  { weekLabel: 'Week 3 (Aug 15–21)', avgTemp: 27.1, avgHumidity: 75, totalRainfallMm: 45.2, wetnessHoursTotal: 48.5, maxDsv: 4, diseaseRiskEvents: 3, irrigationCyclesRun: 1, healthGrade: 'B' },
  { weekLabel: 'Week 4 (Current)', avgTemp: 28.4, avgHumidity: 72, totalRainfallMm: 14.0, wetnessHoursTotal: 29.8, maxDsv: 4, diseaseRiskEvents: 2, irrigationCyclesRun: 4, healthGrade: 'A' },
];

export const DEMO_MONTHLY_REPORTS: MonthlyReport[] = [
  { monthLabel: 'June 2026', avgTemp: 23.5, avgHumidity: 58, totalRainfallMm: 42.0, highRiskDays: 1, scansPerformed: 14, healthyScanPercent: 96, yieldEstimateKg: 1450 },
  { monthLabel: 'July 2026', avgTemp: 25.2, avgHumidity: 66, totalRainfallMm: 98.5, highRiskDays: 4, scansPerformed: 22, healthyScanPercent: 91, yieldEstimateKg: 1820 },
  { monthLabel: 'August 2026', avgTemp: 27.4, avgHumidity: 71, totalRainfallMm: 112.0, highRiskDays: 6, scansPerformed: 31, healthyScanPercent: 88, yieldEstimateKg: 2100 },
];

export const DEFAULT_SETTINGS: FarmSettings = {
  farmName: 'Sunrise Farm',
  crop: 'Tomato',
  cropType: 'tomato',
  growthStage: 'Fruiting',
  hubAddress: '192.168.1.100',
  riskAlerts: true,
  irrigationAlerts: true,
  nodeAlerts: true,
  theme: 'light',
  scenario: 'high',
  cropPlots: DEFAULT_CROP_PLOTS,
  selectedCropTypes: ['tomato', 'potato', 'grape'],
};

export function formatTimeAgo(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
