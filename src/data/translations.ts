import type { Language } from './types';

export interface TranslationSet {
  appTitle: string;
  appSubtitle: string;
  selectLanguage: string;
  scanLeafHeader: string;
  scanLeafSubtitle: string;
  tapToScan: string;
  openCamera: string;
  rescanLeaf: string;
  scanning: string;
  scanResultTitle: string;
  healthyLeaf: string;
  healthyLeafDesc: string;
  diseaseDetected: string;
  earlyBlightName: string;
  earlyBlightRemedy: string;
  lateBlightName: string;
  lateBlightRemedy: string;
  listenAudio: string;
  listening: string;
  stopAudio: string;
  kisanVoiceTitle: string;
  kisanVoiceSub: string;
  
  // Status badges & cards
  soilMoistureTitle: string;
  soilDryAlert: string;
  soilOptimal: string;
  turnPumpOn: string;
  pumpRunning: string;
  
  // Weather
  weatherTitle: string;
  rainExpected: string;
  noRain: string;
  livePuneWeather: string;
  
  // Hardware status
  hardwareTitle: string;
  hardwareOk: string;
  hardwareFault: string;
  hardwareFaultDesc: string;
  
  // Crop plots
  activeCropsTitle: string;
  primaryCrop: string;
  monitoredLive: string;
  setPrimaryCropBtn: string;
  
  // Location
  locationSelectTitle: string;

  // Navigation & Top Header
  navOverview: string;
  navScan: string;
  navRisk: string;
  navAlerts: string;
  navNodes: string;
  navAnalytics: string;
  navSettings: string;
  demoScenarioLabel: string;
  localOnlineLabel: string;
  
  // AI Voice & Text Bot
  kisanAiBotTitle: string;
  kisanAiBotSub: string;
  askPlaceholder: string;
  sendBtn: string;
  micSpeakBtn: string;
  quickPromptsTitle: string;
  askMoisturePrompt: string;
  askDiseasePrompt: string;
  askHardwarePrompt: string;
  askWeatherPrompt: string;
  
  // Risk View Labels
  riskViewTitle: string;
  riskViewSub: string;
  currentRiskTierLabel: string;
  lastCalculatedLabel: string;
  wetnessHoursLabel: string;
  meanTempLabel: string;
  currentDsvLabel: string;
  accumulatedDsvLabel: string;
  currentSensorsLabel: string;
  temperatureLabel: string;
  humidityLabel: string;
  soilMoistureLabel: string;
  rainfallLabel: string;
  lastScanResultLabel: string;
  noVisibleSymptomsText: string;
  pathogenTitle: string;
  remedyActionTitle: string;

  // Scan View Labels
  selectCropToScanLabel: string;
  chooseFileDragText: string;
  takeLivePhotoBtn: string;
  uploadFileBtn: string;
  samplePresetsLabel: string;
  healthyPresetText: string;
  earlyBlightPresetText: string;
  blurryPresetText: string;

  // Scan History
  scanHistoryTitle: string;
  autoDeleteNotice: string;
  deleteRecordBtn: string;
  clearHistoryBtn: string;
  noScanHistoryText: string;

  // Alerts View
  alertsHeader: string;
  unreadAlertsNotice: string;
  allAlertsReviewed: string;
  markAllReadBtn: string;
  markAsReadBtn: string;
  noAlertsToShow: string;
  filterAll: string;
  filterUnread: string;
  priorityHigh: string;
  priorityAttention: string;
  priorityInfo: string;
  priorityLevelsTitle: string;
  highPriorityDesc: string;
  attentionDesc: string;
  infoDesc: string;

  // Nodes View
  nodesHeader: string;
  nodesSub: string;
  localArchTitle: string;
  fieldHubTitle: string;
  onlineStatus: string;
  offlineStatus: string;
  noInternetRequired: string;
  batteryLabel: string;
  sensorFailurePolicyTitle: string;
  sensorFailurePolicyDesc: string;

  // Analytics View
  analyticsHeader: string;
  analyticsSub: string;
  exportCsvBtn: string;
  tabLive7Day: string;
  tabWeekly: string;
  tabMonthly: string;
  currentDsvStat: string;
  peakDsvStat: string;
  avgTempStat: string;
  lowSoilDaysStat: string;

  // Settings
  settingsTitle: string;
  cropSelectHeading: string;
  selectAllCrops: string;
  scenarioHeading: string;
  saveSettingsBtn: string;
  settingsSavedToast: string;

  // OpenCV Integration Pipeline & Tech Card
  openCvCardTitle: string;
  openCvCardSubtitle: string;
  openCvCardDesc: string;
  openCvPipelineTitle: string;
  stepCameraTitle: string;
  stepCameraDesc: string;
  stepOpenCvTitle: string;
  stepOpenCvDesc: string;
  stepTfliteTitle: string;
  stepTfliteDesc: string;
  stepDetectionTitle: string;
  stepDetectionDesc: string;
  stepAdvisoryTitle: string;
  stepAdvisoryDesc: string;

  // Pump Timer & Localized Controls
  selectPumpTimerDuration: string;
  add5Min: string;
  stopPumpNow: string;
  customEditTimer: string;
  minShort: string;
  turnPumpOnTimerTemplate: string;
  decrease1Min: string;
  increase1Min: string;
  pumpRunningCountdown: string;
  simulateFault: string;
  resetHardwareOk: string;
  scansSaved: string;
  tapCropToSetPrimary: string;
  activeMonitored: string;
  diseaseModelLabel: string;
  rainForecastProb: string;
  snapLivePhotosHint: string;
  selectMultiplePhotosTip: string;
  presetHealthySub: string;
  presetBlightSub: string;
  presetBlurrySub: string;

  // Simulation Scenarios
  scenarioNormalTitle: string;
  scenarioNormalDesc: string;
  scenarioBuildingTitle: string;
  scenarioBuildingDesc: string;
  scenarioHighTitle: string;
  scenarioHighDesc: string;
  scenarioSymptomsHighTitle: string;
  scenarioSymptomsHighDesc: string;
  scenarioSensorFailureTitle: string;
  scenarioSensorFailureDesc: string;
  scenarioPoorImageTitle: string;
  scenarioPoorImageDesc: string;
  activeLabel: string;

  // Edge AI Stack & System Actions
  edgeAiSectionTitle: string;
  openCvPrepLayer: string;
  tfLiteInferenceLayer: string;
  tfLiteClassifier: string;
  tfLiteDesc: string;
  pipelineFlowHeader: string;
  pipelineCropCamera: string;
  pipelineDetection: string;
  pipelineAdvisory: string;
  systemActionsTitle: string;
  fullSystemResetTitle: string;
  fullSystemResetDesc: string;
  fullResetBtn: string;

  // Scan Card & History Labels
  scanThumbnailAlt: string;
  confLabel: string;

  // Analytics & Forecast report labels
  avgTempHum: string;
  totalRainfallLabel: string;
  wetnessHoursStatLabel: string;
  irrigationCyclesLabel: string;
  estimatedHarvestYield: string;
  healthyScansLabel: string;
  totalScansLabel: string;
  rainfallLabelShort: string;
  detailedScanReportTitle: string;
  targetedDosageTitle: string;
  realtimeBiometricsDesc: string;
  dayLabel: string;
  todayLabel: string;
  riskLabel: string;
}

export const TRANSLATIONS: Record<Language, TranslationSet> = {
  mr: {
    appTitle: "शेतकरी स्मार्ट सहाय्यक",
    appSubtitle: "थेट शेती व पीक नियंत्रण प्रणाली",
    selectLanguage: "भाषा निवडा",
    scanLeafHeader: "📸 पानांची रोगाची तपासणी करा",
    scanLeafSubtitle: "पिकाच्या पानाचा फोटो काढा किंवा अपलोड करा — त्वरित रोग निदान व उपाय मिळवा",
    tapToScan: "📁 फोटो अपलोड करा",
    openCamera: "📷 थेट कॅमेरा वापरा",
    rescanLeaf: "🔄 नवीन पानाची तपासणी करा",
    scanning: "तपासणी सुरू आहे...",
    scanResultTitle: "निदान निकाल",
    healthyLeaf: "पाने निरोगी आहेत ✅",
    healthyLeafDesc: "पिकावर कोणताही रोग आढळला नाही. नियमित काळजी घ्या.",
    diseaseDetected: "🚨 रोग आढळला: टोमॅटो अल्टरनेरिया (Early Blight)",
    earlyBlightName: "टोमॅटो अल्टरनेरिया रोग (Early Blight)",
    earlyBlightRemedy: "उपाय: सकाळी २ ग्रॅम मॅनकोझेब (Mancozeb 75% WP) प्रति लिटर पाण्यात मिसळून फवारणी करा.",
    lateBlightName: "बटाटा तांबेरा रोग (Late Blight)",
    lateBlightRemedy: "उपाय: कॉपर ऑक्सिक्लोराईड ३ ग्रॅम प्रति लिटर पाण्यात मिसळून तात्काळ फवारणी करा.",
    listenAudio: "🔊 माहिती ऐका (बोलून दाखवा)",
    listening: "बोलत आहे...",
    stopAudio: "⏹️ आवाज बंद करा",
    kisanVoiceTitle: "किसान AI व्हॉईस असिस्टंट",
    kisanVoiceSub: "आवाजात ऐका व बोला",
    
    soilMoistureTitle: "💧 जमिनीतील ओलावा व पाणी पंप",
    soilDryAlert: "जमीन सुकली आहे (२२%) — पिकाला पाण्याची गरज आहे! 🚰",
    soilOptimal: "जमिनीतील ओलावा योग्य आहे (५६%) — सध्या पाण्याची गरज नाही 👍",
    turnPumpOn: "🚰 मोटर चालू करा",
    pumpRunning: "✅ मोटर चालू आहे",
    
    weatherTitle: "🌦️ हवामान व पावसाचा अंदाज",
    rainExpected: "पुढील २-३ दिवसांत पावसाची १५% शक्यता 🌧️",
    noRain: "आज दिवसभर उघडीप व ऊन (२९.२°C) ☀️",
    livePuneWeather: "हवामान अंदाज केंद्र (IMD Weather)",
    
    hardwareTitle: "⚙️ सेंसर व हार्डवेअर स्थिती",
    hardwareOk: "सर्व सेंसर (RPi / ESP32) सुरळीत सुरू आहेत ✅",
    hardwareFault: "🚨 सेंसर दोष: पाऊस सेंसर केबल बंद आहे!",
    hardwareFaultDesc: "ऑप्टिकल रेन सेंसर केबल जोडणी तपासा.",
    
    activeCropsTitle: "🌾 तुमची ५ प्रमुख पिके (थेट सिंक व नियंत्रण)",
    primaryCrop: "● मुख्य पीक",
    monitoredLive: "✓ चालू पीक",
    setPrimaryCropBtn: "मुख्य पीक बनवा",
    
    locationSelectTitle: "शेताचे ठिकाण निवडा",

    navOverview: "मुख्य पान",
    navScan: "रोग तपासणी",
    navRisk: "रोग इशारा",
    navAlerts: "इशारे",
    navNodes: "सेंसर",
    navAnalytics: "अहवाल",
    navSettings: "सेटिंग्ज",
    demoScenarioLabel: "डेमो परिस्थिती:",
    localOnlineLabel: "थेट जोडणी · ऑनलाइन",
    
    kisanAiBotTitle: "🤖 किसान AI व्हॉईस बॉट",
    kisanAiBotSub: "बोलून किंवा टाईप करून शेतीचे प्रश्न विचारा",
    askPlaceholder: "प्रश्न टाईप करा किंवा मायक्रोफोन दाबा...",
    sendBtn: "पाठवा",
    micSpeakBtn: "🎙️ बोला",
    quickPromptsTitle: "त्वरित प्रश्न निवडा:",
    askMoisturePrompt: "माझ्या शेताला पाण्याची गरज आहे का?",
    askDiseasePrompt: "माझ्या पिकाची रोगाची स्थिती काय आहे?",
    askHardwarePrompt: "सेंसर ठीक सुरू आहेत का?",
    askWeatherPrompt: "आज आणि उद्या पाऊस पडणार का?",
    
    // Risk View Labels
    riskViewTitle: "🌾 पीक रोग अंदाज व गणिती मॉडेल",
    riskViewSub: "हवामान आणि ओलाव्यावर आधारित रोगाचा धोका",
    currentRiskTierLabel: "सध्याची धोका पातळी (Risk Tier)",
    lastCalculatedLabel: "शेवटचे मोजमाप",
    wetnessHoursLabel: "ओलाव्याचे तास",
    meanTempLabel: "सरासरी तापमान (ओलावा वेळ)",
    currentDsvLabel: "सध्याचा रोग सूचकांक (DSV)",
    accumulatedDsvLabel: "एकूण साचलेला सूचकांक (DSV)",
    currentSensorsLabel: "सध्याचे सेंसर वाचन (Sensor Readings)",
    temperatureLabel: "तापमान",
    humidityLabel: "हवेतील आद्रतेचे प्रमाण",
    soilMoistureLabel: "जमिनीतील ओलावा",
    rainfallLabel: "पाऊस प्रमाण",
    lastScanResultLabel: "शेवटच्या पानांच्या तपासणीचा निकाल",
    noVisibleSymptomsText: "पिकावर कोणतेही लक्षण नाही (निरोगी)",
    pathogenTitle: "रोगकारक बुरशी",
    remedyActionTitle: "तात्काळ फवारणी उपाय",

    // Scan View Labels
    selectCropToScanLabel: "तपासणीसाठी पीक निवडा:",
    chooseFileDragText: "पानाचा फोटो निवडा किंवा येथे टाका",
    takeLivePhotoBtn: "📷 थेट कॅमेरा फोटो काढा",
    uploadFileBtn: "📁 फोटो अपलोड करा",
    samplePresetsLabel: "मोजमाप सॅम्पल फोटो:",
    healthyPresetText: "निरोगी पान",
    earlyBlightPresetText: "तांबेरा रोग",
    blurryPresetText: "अस्पष्ट फोटो",

    // Scan History
    scanHistoryTitle: "📜 पानांच्या तपासणीचा इतिहास (६ महिन्यांचा साठवलेला डेटा)",
    autoDeleteNotice: "ℹ️ ६ महिन्यांपेक्षा (१८० दिवस) जुने सर्व रेकॉर्ड आपोआप हटवले जातात.",
    deleteRecordBtn: "हटवा",
    clearHistoryBtn: "सर्व इतिहास हटवा",
    noScanHistoryText: "अजून कोणतीही तपासणी साठवलेली नाही. वरील बटणावर दाबून तपासणी करा.",

    // Alerts View
    alertsHeader: "इशारे आणि सूचना",
    unreadAlertsNotice: "अवाचलेले इशारे लक्ष देणे गरजेचे आहे",
    allAlertsReviewed: "सर्व इशारे वाचले आहेत",
    markAllReadBtn: "सर्व वाचलेले दाखवा",
    markAsReadBtn: "वाचलेले दाखवा",
    noAlertsToShow: "कोणताही इशारा नाही",
    filterAll: "सर्व",
    filterUnread: "नवीन",
    priorityHigh: "उच्च प्राधान्य",
    priorityAttention: "लक्ष द्या",
    priorityInfo: "सूचना",
    priorityLevelsTitle: "प्राधान्य पातळी",
    highPriorityDesc: "तात्काळ शेताची पाहणी करा.",
    attentionDesc: "काही घटकांवर लक्ष ठेवणे आवश्यक आहे.",
    infoDesc: "सामान्य सिस्टीम माहिती.",

    // Nodes View
    nodesHeader: "सेंसर आणि नोड्स",
    nodesSub: "सिस्टम रचना: ESP32 सेंसर नोड्स → वायफाय → मुख्य हब (Raspberry Pi)",
    localArchTitle: "लोकल नेटवर्क संरचना",
    fieldHubTitle: "मुख्य शेत हब (Raspberry Pi 4)",
    onlineStatus: "सुरू (Online)",
    offlineStatus: "बंद (Offline)",
    noInternetRequired: "इंटरनेटची गरज नाही. सर्व काम स्थानिक नेटवर्कवर होते.",
    batteryLabel: "बॅटरी",
    sensorFailurePolicyTitle: "सेंसर न मिळाल्यास नियम:",
    sensorFailurePolicyDesc: "सेंसर डिस्कनेक्ट झाल्यास शेवटचे रीडिंग वापरले जात नाही.",

    // Analytics View
    analyticsHeader: "शेती व पीक अहवाल",
    analyticsSub: "Raspberry Pi द्वारे नोंदवलेला दैनंदिन डेटा, साप्ताहिक व मासिक अहवाल",
    exportCsvBtn: "📥 CSV अहवाल डाऊनलोड करा",
    tabLive7Day: "📊 ७-दिवसांचा ट्रेंड",
    tabWeekly: "📅 साप्ताहिक अहवाल",
    tabMonthly: "🌾 मासिक पीक आरोग्य",
    currentDsvStat: "सध्याचा DSV",
    peakDsvStat: "उच्चतम DSV",
    avgTempStat: "सरासरी तापमान",
    lowSoilDaysStat: "कमी ओलाव्याचे दिवस",

    settingsTitle: "⚙️ शेती व पीक सेटिंग्ज",
    cropSelectHeading: "पिके निवडा (एकापेक्षा जास्त पिके शेतात असतील तर)",
    selectAllCrops: "सर्व पिके निवडा",
    scenarioHeading: "डेमो परिस्थिती निवडा (सिम्युलेशन)",
    saveSettingsBtn: "सेटिंग्ज जतन करा",
    settingsSavedToast: "✅ सेटिंग्ज यशस्वीरित्या अपडेट झाल्या!",

    // OpenCV Integration Pipeline & Tech Card
    openCvCardTitle: "OPENCV",
    openCvCardSubtitle: "कॉम्प्युटर व्हिजन व इमेज प्रीप्रोसेसिंग",
    openCvCardDesc: "Checks image quality and prepares crop images before Edge-AI inference.",
    openCvPipelineTitle: "📸 OpenCV व TensorFlow Lite एआय डिटेक्शन पाइपलाइन",
    stepCameraTitle: "📷 CROP CAMERA",
    stepCameraDesc: "Crop Image Capture",
    stepOpenCvTitle: "🔍 OPENCV",
    stepOpenCvDesc: "Image Processing & Quality Check",
    stepTfliteTitle: "🧠 TENSORFLOW LITE",
    stepTfliteDesc: "AI Inference",
    stepDetectionTitle: "🌱 DETECTION",
    stepDetectionDesc: "Disease / Pest Analysis",
    stepAdvisoryTitle: "💡 ADVISORY",
    stepAdvisoryDesc: "Explainable Recommendation",

    selectPumpTimerDuration: "⏱️ पाण्याच्या मोटर टायमरचा वेळ निवडा:",
    add5Min: "➕ +५ मि. वाढवा",
    stopPumpNow: "⏹️ मोटर आताच बंद करा",
    customEditTimer: "मॅन्युअल टायमर बदल:",
    minShort: "मि.",
    turnPumpOnTimerTemplate: "पाण्याची मोटर चालू करा ({mins}-मि. टायमर)",
    decrease1Min: "१ मि. कमी करा",
    increase1Min: "१ मि. वाढवा",
    pumpRunningCountdown: "🚰 मोटर सुरू आहे · वेळ सुरू आहे",
    simulateFault: "सेंसर दोष चाचणी ⚠️",
    resetHardwareOk: "सेंसर पूर्ववत करा ✅",
    scansSaved: "तपासण्या साठवल्या",
    tapCropToSetPrimary: "खालील कोणत्याही पिकावर दाबून त्याला मुख्य पीक बनवा",
    activeMonitored: "✅ सक्रिय पीक मोजणी",
    diseaseModelLabel: "रोग मॉडेल:",
    rainForecastProb: "पावसाचा अंदाज: {prob}% शक्यता",
    snapLivePhotosHint: "थेट फोटो काढा किंवा १ ते ५ पानांचे फोटो निवडून तपासणी करा",
    selectMultiplePhotosTip: "💡 टीप: तुम्ही गॅलरीमधून एकाच वेळी अनेक फोटो निवडू शकता!",
    presetHealthySub: "निरोगी पान",
    presetBlightSub: "अल्टरनेरिया रोग",
    presetBlurrySub: "अस्पष्ट फोटो पुनरतपासणी",

    scenarioNormalTitle: "सामान्य परिस्थिती (निरोगी)",
    scenarioNormalDesc: "कमी धोका, सर्व सेंसर सुरू, पाण्यासाठी मोटरची गरज नाही",
    scenarioBuildingTitle: "रोगाचा धोका वाढतोय",
    scenarioBuildingDesc: "DSV सूचकांक वाढतोय, धोका उच्च पातळीकडे चालू आहे",
    scenarioHighTitle: "उच्च रोगाचा धोका (Early Blight)",
    scenarioHighDesc: "अल्टरनेरिया रोगासाठी अनुकूल हवामान परिस्थिती",
    scenarioSymptomsHighTitle: "लक्षणे + उच्च धोका",
    scenarioSymptomsHighDesc: "उच्च प्राधान्य — पानांवर स्पष्ट रोगाची लक्षणे आढळली",
    scenarioSensorFailureTitle: "सेंसर दोष परिस्थिती",
    scenarioSensorFailureDesc: "जमिनीचा ओलावा सेंसर बंद आहे, सिंचन रोखले",
    scenarioPoorImageTitle: "अस्पष्ट फोटो परिस्थिती",
    scenarioPoorImageDesc: "कॅमेरा फोटो अस्पष्ट असल्यामुळे रोगाची तपासणी पूर्ण झाली नाही",
    activeLabel: "● सक्रिय",

    edgeAiSectionTitle: "🔍 Edge AI व कॉम्प्युटर व्हिजन रचना",
    openCvPrepLayer: "प्रीप्रोसेसिंग लेयर",
    tfLiteInferenceLayer: "एआय इन्फरन्स लेयर",
    tfLiteClassifier: "एज न्युरल क्लासिफायर",
    tfLiteDesc: "Raspberry Pi मुख्य हबवर पानांच्या २२४x२२४ इमेजवर थेट एआय रोग निदान चालवते.",
    pipelineFlowHeader: "एआय प्रक्रिया पायपलाइन:",
    pipelineCropCamera: "📷 CROP CAMERA",
    pipelineDetection: "🌱 रोग निदान",
    pipelineAdvisory: "💡 फवारणी सल्ला",
    systemActionsTitle: "🚨 सिस्टीम रीसेट आणि कृती",
    fullSystemResetTitle: "पूर्ण सिस्टीम रीसेट",
    fullSystemResetDesc: "साठवलेला सर्व पीक डेटा, लॉग आणि सेटिंग्ज हटवून सिस्टीम नवीन करा",
    fullResetBtn: "🔄 सर्व डेटा रीसेट करा",

    scanThumbnailAlt: "पानाचा फोटो",
    confLabel: "खात्री",

    avgTempHum: "सरासरी तापमान / आद्रता",
    totalRainfallLabel: "एकूण पाऊस",
    wetnessHoursStatLabel: "ओलाव्याचे तास",
    irrigationCyclesLabel: "सिंचन फेऱ्या",
    estimatedHarvestYield: "अंदाजित पीक उत्पादन",
    healthyScansLabel: "निरोगी तपासण्या:",
    totalScansLabel: "एकूण तपासण्या:",
    rainfallLabelShort: "पाऊस:",
    detailedScanReportTitle: "तपशीलवार एआय अहवाल",
    targetedDosageTitle: "योग्य फवारणी औषध प्रमाण व वेळ",
    realtimeBiometricsDesc: "ESP32 सेंसर व OpenCV कडून थेट माहिती",
    dayLabel: "दिवस",
    todayLabel: "आज",
    riskLabel: "धोका",
  },
  
  hi: {
    appTitle: "किसान स्मार्ट सहायक",
    appSubtitle: "सीधा खेत एवं फसल नियंत्रण प्रणाली",
    selectLanguage: "भाषा चुनें",
    scanLeafHeader: "📸 पत्ती रोग स्कैनर (तुरंत जांच)",
    scanLeafSubtitle: "फसल के पत्ते की फोटो अपलोड करें — तुरंत रोग और इलाज की जानकारी पाएं",
    tapToScan: "📁 फोटो अपलोड करें",
    openCamera: "📷 लाइव कैमरा इस्तेमाल करें",
    rescanLeaf: "🔄 नई पत्ती की जांच करें",
    scanning: "जांच हो रही है...",
    scanResultTitle: "जांच परिणाम",
    healthyLeaf: "पत्ती स्वस्थ है ✅",
    healthyLeafDesc: "फसल पर कोई रोग नहीं पाया गया। नियमित देखभाल जारी रखें।",
    diseaseDetected: "🚨 रोग पाया गया: टमाटर अगेती झुलसा (Early Blight)",
    earlyBlightName: "टमाटर अगेती झुलसा (Early Blight)",
    earlyBlightRemedy: "उपाय: 2 ग्राम मैंकोजेब (Mancozeb 75% WP) प्रति लीटर पानी में मिलाकर सुबह छिड़काव करें।",
    lateBlightName: "आलू पछेती झुलसा (Late Blight)",
    lateBlightRemedy: "उपाय: कॉपर ऑक्सीक्लोराइड 3 ग्राम प्रति लीटर पानी में मिलाकर तुरंत छिड़काव करें।",
    listenAudio: "🔊 जानकारी सुनें (बोलकर बताएं)",
    listening: "बोल रहा है...",
    stopAudio: "⏹️ आवाज बंद करें",
    kisanVoiceTitle: "किसान AI वॉयस असिस्टेंट",
    kisanVoiceSub: "आवाज में सुनें और बोलें",
    
    soilMoistureTitle: "💧 मिट्टी की नमी और सिंचाई पंप",
    soilDryAlert: "मिट्टी सूखी है (22%) — फसल को पानी की आवश्यकता है! 🚰",
    soilOptimal: "मिट्टी में पर्याप्त नमी है (56%) — अभी पानी की जरूरत नहीं 👍",
    turnPumpOn: "🚰 मोटर चालू करें",
    pumpRunning: "✅ मोटर चालू है",
    
    weatherTitle: "🌦️ मौसम और बारिश का अनुमान",
    rainExpected: "अगले 2-3 दिनों में 15% बारिश की संभावना 🌧️",
    noRain: "आज दिन भर धूप (29.2°C) ☀️",
    livePuneWeather: "मौसम केंद्र (IMD Weather)",
    
    hardwareTitle: "⚙️ सेंसर एवं हार्डवेयर स्थिति",
    hardwareOk: "सभी सेंसर (RPi / ESP32) सही काम कर रहे हैं ✅",
    hardwareFault: "🚨 सेंसर खराबी: बारिश सेंसर केबल डिस्कनेक्ट है!",
    hardwareFaultDesc: "ऑप्टिकल रेन सेंसर वायर की जांच करें।",
    
    activeCropsTitle: "🌾 आपकी 5 फसलें (सिंक एवं नियंत्रण)",
    primaryCrop: "● मुख्य फसल",
    monitoredLive: "✓ सक्रिय फसल",
    setPrimaryCropBtn: "मुख्य फसल बनाएं",
    
    locationSelectTitle: "खेत का स्थान चुनें",

    navOverview: "मुख्य पृष्ठ",
    navScan: "रोग जांच",
    navRisk: "रोग अलर्ट",
    navAlerts: "चेतावनी",
    navNodes: "सेंसर",
    navAnalytics: "रिपोर्ट",
    navSettings: "सेटिंग्स",
    demoScenarioLabel: "डेमो स्थिति:",
    localOnlineLabel: "सीधा संपर्क · ऑनलाइन",
    
    kisanAiBotTitle: "🤖 किसान AI वॉइस बॉट",
    kisanAiBotSub: "बोलकर या टाइप करके सवाल पूछें",
    askPlaceholder: "सवाल टाइप करें या माइक दबाएं...",
    sendBtn: "भेजें",
    micSpeakBtn: "🎙️ बोलें",
    quickPromptsTitle: "तुरंत सवाल चुनें:",
    askMoisturePrompt: "क्या खेत को पानी की जरूरत है?",
    askDiseasePrompt: "मेरी फसल के रोग की क्या स्थिति है?",
    askHardwarePrompt: "क्या सभी सेंसर सही काम कर रहे हैं?",
    askWeatherPrompt: "क्या आज बारिश होगी?",
    
    // Risk View Labels
    riskViewTitle: "🌾 बीमारी का खतरा मॉडल",
    riskViewSub: "मौसम के अनुसार बीमारी की संभावना",
    currentRiskTierLabel: "वर्तमान जोखिम स्तर (Risk Tier)",
    lastCalculatedLabel: "अंतिम गणना",
    wetnessHoursLabel: "नमी के घंटे",
    meanTempLabel: "औसत तापमान (नमी के समय)",
    currentDsvLabel: "वर्तमान रोग सूचकांक (DSV)",
    accumulatedDsvLabel: "कुल संचित सूचकांक (DSV)",
    currentSensorsLabel: "वर्तमान सेंसर रीडिंग",
    temperatureLabel: "तापमान",
    humidityLabel: "हवा की नमी (Humidity)",
    soilMoistureLabel: "मिट्टी की नमी",
    rainfallLabel: "बारिश का स्तर",
    lastScanResultLabel: "अंतिम पत्ती जांच परिणाम",
    noVisibleSymptomsText: "फसल पर कोई लक्षण नहीं (स्वस्थ)",
    pathogenTitle: "रोगजनक (Pathogen)",
    remedyActionTitle: "दवा का छिड़काव",

    // Scan View Labels
    selectCropToScanLabel: "जांच के लिए फसल चुनें:",
    chooseFileDragText: "पत्ते की फोटो चुनें या यहां खींचें",
    takeLivePhotoBtn: "📷 लाइव कैमरा से फोटो खींचें",
    uploadFileBtn: "📁 फोटो अपलोड करें",
    samplePresetsLabel: "सैंपल फोटो जांचें:",
    healthyPresetText: "स्वस्थ पत्ता",
    earlyBlightPresetText: "झुलसा रोग",
    blurryPresetText: "धुंधली फोटो",

    // Scan History
    scanHistoryTitle: "📜 पत्ती जांच इतिहास (6 महीने का सुरक्षित डेटा)",
    autoDeleteNotice: "ℹ️ 6 महीने से पुराने सभी रिकॉर्ड अपने आप डिलीट हो जाते हैं।",
    deleteRecordBtn: "हटाएं",
    clearHistoryBtn: "सारे रिकॉर्ड हटाएं",
    noScanHistoryText: "अभी तक कोई जांच सेव नहीं की गई है।",

    // Alerts View
    alertsHeader: "चेतावनी और सूचनाएं",
    unreadAlertsNotice: "बिना पढ़े अलर्ट पर ध्यान दें",
    allAlertsReviewed: "सभी अलर्ट देखे गए",
    markAllReadBtn: "सभी पढ़े हुए मार्क करें",
    markAsReadBtn: "पढ़ा हुआ मार्क करें",
    noAlertsToShow: "कोई अलर्ट नहीं है",
    filterAll: "सभी",
    filterUnread: "अपठित",
    priorityHigh: "उच्च प्राथमिकता",
    priorityAttention: "ध्यान दें",
    priorityInfo: "सूचना",
    priorityLevelsTitle: "प्राथमिकता का स्तर",
    highPriorityDesc: "तुरंत खेत का निरीक्षण करें।",
    attentionDesc: "निगरानी की जरूरत है।",
    infoDesc: "सामान्य सिस्टम जानकारी।",

    // Nodes View
    nodesHeader: "सेंसर और नोड्स",
    nodesSub: "सिस्टम संरचना: ESP32 सेंसर → लोकल वाई-फाई → रास्पबेरी पाई",
    localArchTitle: "लोकल नेटवर्क आर्किटेक्चर",
    fieldHubTitle: "मुख्य फील्ड हब (Raspberry Pi 4)",
    onlineStatus: "सक्रिय (Online)",
    offlineStatus: "बंद (Offline)",
    noInternetRequired: "इंटरनेट की आवश्यकता नहीं है। सारा काम लोकल नेटवर्क पर होता है।",
    batteryLabel: "बैटरी",
    sensorFailurePolicyTitle: "सेंसर विफलता नीति:",
    sensorFailurePolicyDesc: "सेंसर डिस्कनेक्ट होने पर पिछला डेटा नहीं माना जाएगा।",

    // Analytics View
    analyticsHeader: "खेत और फसल रिपोर्ट",
    analyticsSub: "रास्पबेरी पाई द्वारा दर्ज दैनिक डेटा, साप्ताहिक और मासिक रिपोर्ट",
    exportCsvBtn: "📥 CSV रिपोर्ट डाउनलोड करें",
    tabLive7Day: "📊 7-दिन का ट्रेंड",
    tabWeekly: "📅 साप्ताहिक रिपोर्ट",
    tabMonthly: "🌾 मासिक फसल रिपोर्ट",
    currentDsvStat: "वर्तमान DSV",
    peakDsvStat: "अधिकतम DSV",
    avgTempStat: "औसत तापमान",
    lowSoilDaysStat: "कम नमी के दिन",

    settingsTitle: "⚙️ खेत और फसल सेटिंग्स",
    cropSelectHeading: "अपनी फसलें चुनें",
    selectAllCrops: "सभी फसलें चुनें",
    scenarioHeading: "डेमो स्थिति चुनें",
    saveSettingsBtn: "सेटिंग्स सेव करें",
    settingsSavedToast: "✅ सेटिंग्स अपडेट हो गईं!",

    // OpenCV Integration Pipeline & Tech Card
    openCvCardTitle: "OPENCV",
    openCvCardSubtitle: "कंप्यूटर विजन और इमेज प्रीप्रोसेसिंग",
    openCvCardDesc: "Checks image quality and prepares crop images before Edge-AI inference.",
    openCvPipelineTitle: "📸 OpenCV और TensorFlow Lite AI डिटेक्शन पाइपलाइन",
    stepCameraTitle: "📷 CROP CAMERA",
    stepCameraDesc: "Crop Image Capture",
    stepOpenCvTitle: "🔍 OPENCV",
    stepOpenCvDesc: "Image Processing & Quality Check",
    stepTfliteTitle: "🧠 TENSORFLOW LITE",
    stepTfliteDesc: "AI Inference",
    stepDetectionTitle: "🌱 DETECTION",
    stepDetectionDesc: "Disease / Pest Analysis",
    stepAdvisoryTitle: "💡 ADVISORY",
    stepAdvisoryDesc: "Explainable Recommendation",

    selectPumpTimerDuration: "⏱️ सिंचाई मोटर टाइमर अवधि चुनें:",
    add5Min: "➕ +5 मिनट जोड़ें",
    stopPumpNow: "⏹️ मोटर अभी बंद करें",
    customEditTimer: "कस्टम टाइमर एडिट (मैनुअल):",
    minShort: "मिन",
    turnPumpOnTimerTemplate: "सिंचाई मोटर चालू करें ({mins}-मिनट टाइमर)",
    decrease1Min: "1 मिनट कम करें",
    increase1Min: "1 मिनट बढ़ाएं",
    pumpRunningCountdown: "🚰 मोटर चालू है · उलटी गिनती जारी",
    simulateFault: "सेंसर फॉल्ट सिमुलेट करें ⚠️",
    resetHardwareOk: "हार्डवेयर ओके रीसेट करें ✅",
    scansSaved: "स्कैन सहेजे गए",
    tapCropToSetPrimary: "मुख्य फसल के रूप में सेट करने के लिए नीचे किसी भी फसल कार्ड पर टैप करें",
    activeMonitored: "✅ सक्रिय मॉनिटर की गई",
    diseaseModelLabel: "रोग मॉडल:",
    rainForecastProb: "बारिश का पूर्वानुमान: {prob}% संभावना",
    snapLivePhotosHint: "लाइव फोटो खींचें या त्वरित विश्लेषण के लिए 1 से 5 फोटो चुनें",
    selectMultiplePhotosTip: "💡 टिप: आप अपनी गैलरी से एक साथ कई फोटो चुन सकते हैं!",
    presetHealthySub: "स्वस्थ पत्ता",
    presetBlightSub: "अल्टरनेरिया रोग",
    presetBlurrySub: "धुंधला फोटो दोबारा लें",

    scenarioNormalTitle: "सामान्य स्थिति (नॉर्मल)",
    scenarioNormalDesc: "कम जोखिम, सभी सेंसर चालू, सिंचाई की आवश्यकता नहीं",
    scenarioBuildingTitle: "रोग का खतरा बढ़ रहा है",
    scenarioBuildingDesc: "DSV सूचकांक बढ़ रहा है, स्थिति उच्च स्तर की ओर बढ़ रही है",
    scenarioHighTitle: "उच्च रोग जोखिम (Early Blight)",
    scenarioHighDesc: "अगेती झुलसा रोग के लिए अनुकूल मौसम स्थितियां",
    scenarioSymptomsHighTitle: "लक्षण + उच्च जोखिम",
    scenarioSymptomsHighDesc: "उच्च प्राथमिकता — पत्तियों पर स्पष्ट रोग लक्षण मिले",
    scenarioSensorFailureTitle: "सेंसर खराबी स्थिति",
    scenarioSensorFailureDesc: "मृदा नमी सेंसर ऑफलाइन, सिंचाई रोकी गई",
    scenarioPoorImageTitle: "धुंधली फोटो स्थिति",
    scenarioPoorImageDesc: "कैमरा फोटो स्पष्ट न होने के कारण जांच अधूरी",
    activeLabel: "● सक्रिय",

    edgeAiSectionTitle: "🔍 Edge AI एवं कंप्यूटर विजन आर्किटेक्चर",
    openCvPrepLayer: "प्रीप्रोसेसिंग लेयर",
    tfLiteInferenceLayer: "एआई इंफेरेंस लेयर",
    tfLiteClassifier: "एज न्यूरल क्लासिफायर",
    tfLiteDesc: "Raspberry Pi मुख्य हब पर 224x224 लीफ इमेज पर सीधे एआई रोग निदान चलाता है।",
    pipelineFlowHeader: "एआई प्रोसेसिंग पाइपलाइन:",
    pipelineCropCamera: "📷 CROP CAMERA",
    pipelineDetection: "🌱 रोग पहचान",
    pipelineAdvisory: "💡 छिड़काव सलाह",
    systemActionsTitle: "🚨 सिस्टम रीसेट एवं कार्रवाइयां",
    fullSystemResetTitle: "पूर्ण सिस्टम रीसेट",
    fullSystemResetDesc: "सहेजा गया सभी फसल डेटा, लॉग और सेटिंग्स साफ़ करें",
    fullResetBtn: "🔄 पूरा डेटा रीसेट करें",

    scanThumbnailAlt: "पत्ती का फोटो",
    confLabel: "सटीकता",

    avgTempHum: "औसत तापमान / आर्द्रता",
    totalRainfallLabel: "कुल बारिश",
    wetnessHoursStatLabel: "नमी के घंटे",
    irrigationCyclesLabel: "सिंचाई चक्र",
    estimatedHarvestYield: "अनुमानित फसल पैदावार",
    healthyScansLabel: "स्वस्थ स्कैन:",
    totalScansLabel: "कुल स्कैन:",
    rainfallLabelShort: "बारिश:",
    detailedScanReportTitle: "विस्तृत एआई स्कैन रिपोर्ट",
    targetedDosageTitle: "कीटनाशक मात्रा एवं समय",
    realtimeBiometricsDesc: "ESP32 सेंसर और OpenCV से सीधा डेटा",
    dayLabel: "दिन",
    todayLabel: "आज",
    riskLabel: "जोखिम",
  },
  
  kn: {
    appTitle: "ರೈತ ಸ್ಮಾರ್ಟ್ ಸಹಾಯಕ",
    appSubtitle: "ನೇರ ಜಮೀನು ಮತ್ತು ಬೆಳೆ ನಿರ್ವಹಣೆ",
    selectLanguage: "ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ",
    scanLeafHeader: "📸 ಎಲೆ ರೋಗ ಪರೀಕ್ಷೆ (ತಕ್ಷಣ ಫಲಿತಾಂಶ)",
    scanLeafSubtitle: "ಎಲೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ — ರೋಗ ಮತ್ತು ಔಷಧಿಯ ವಿವರ ಪಡೆಯಿರಿ",
    tapToScan: "📁 ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    openCamera: "📷 ಕ್ಯಾಮೆರಾ ಬಳಸಿ",
    rescanLeaf: "🔄 ಹೊಸ ಎಲೆ ಪರೀಕ್ಷಿಸಿ",
    scanning: "ಪರೀಕ್ಷಿಸಲಾಗುತ್ತಿದೆ...",
    scanResultTitle: "ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶ",
    healthyLeaf: "ಎಲೆ ಆರೋಗ್ಯಕರವಾಗಿದೆ ✅",
    healthyLeafDesc: "ಯಾವುದೇ ರೋಗದ ಲಕ್ಷಣಗಳಿಲ್ಲ. ನಿಯಮಿತವಾಗಿ ಗಮನಿಸಿ.",
    diseaseDetected: "🚨 ರೋಗ ಪತ್ತೆಯಾಗಿದೆ: ಟೊಮೆಟೊ ಅರ್ಲಿ ಬ್ಲೈಟ್ (Early Blight)",
    earlyBlightName: "ಟೊಮೆಟೊ ಅರ್ಲಿ ಬ್ಲೈಟ್ ರೋಗ",
    earlyBlightRemedy: "ಪರಿಹಾರ: 2 ಗ್ರಾಂ ಮ್ಯಾಂಕೋಜೆಬ್ (Mancozeb 75% WP) ಅನ್ನು 1 ಲೀಟರ್ ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.",
    lateBlightName: "ಆಲೂಗಡ್ಡೆ ಲೇಟ್ ಬ್ಲೈಟ್ ರೋಗ",
    lateBlightRemedy: "ಪರಿಹಾರ: ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ 3 ಗ್ರಾಂ ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.",
    listenAudio: "🔊 ಮಾಹಿತಿ ಕೇಳಿ (ಧ್ವನಿ)",
    listening: "ಮಾತನಾಡಲಾಗುತ್ತಿದೆ...",
    stopAudio: "⏹️ ಧ್ವನಿ ನಿಲ್ಲಿಸಿ",
    kisanVoiceTitle: "ರೈತ AI ಧ್ವನಿ ಸಹಾಯಕ",
    kisanVoiceSub: "ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ ಮತ್ತು ಮಾತನಾಡಿ",
    
    soilMoistureTitle: "💧 ಮಣ್ಣಿನ ತೇವಾಂಶ ಮತ್ತು ಪಂಪ್",
    soilDryAlert: "ಮಣ್ಣು ಒಣಗಿದೆ (22%) — ನೀರು ಹಾಯಿಸುವುದು ಅಗತ್ಯ! 🚰",
    soilOptimal: "ಮಣ್ಣಿನಲ್ಲಿ ಸೂಕ್ತ ತೇವಾಂಶವಿದೆ (56%) — ಈಗ ನೀರಿನ ಅಗತ್ಯವಿಲ್ಲ 👍",
    turnPumpOn: "🚰 ಮೋಟಾರ್ ಆನ್ ಮಾಡಿ",
    pumpRunning: "✅ ಮೋಟಾರ್ ಚಾಲನೆಯಲ್ಲಿದೆ",
    
    weatherTitle: "🌦️ ಹವಾಮಾನ ಮತ್ತು ಮಳೆಯ ಮುನ್ಸೂಚನೆ",
    rainExpected: "ಮುಂದಿನ 2-3 ದಿನಗಳಲ್ಲಿ 15% ಮಳೆಯ ಸಾಧ್ಯತೆ 🌧️",
    noRain: "ಇಂದು ಬಿಸಿಲಿನ ವಾತಾವರಣ (29.2°C) ☀️",
    livePuneWeather: "ಹವಾಮಾನ ಕೇಂದ್ರ",
    
    hardwareTitle: "⚙️ ಸಂವೇದಕ (ಸನ್ಸರ್) ಸ್ಥಿತಿ",
    hardwareOk: "ಎಲ್ಲಾ ಸಂವೇದಕಗಳು (RPi / ESP32) ಸಕ್ರಿಯವಾಗಿವೆ ✅",
    hardwareFault: "🚨 ಸಂವೇದಕ ದೋಷ: ಮಳೆ ಸಂವೇದಕ ತಂತಿ ಕಡಿತಗೊಂಡಿದೆ!",
    hardwareFaultDesc: "ಮಳೆ ಸಂವೇದಕ ಕನೆಕ್ಷನ್ ಪರಿಶೀಲಿಸಿ.",
    
    activeCropsTitle: "🌾 ನಿಮ್ಮ 5 ಬೆಳೆಗಳು (ನೇರ ಸಂಪರ್ಕ)",
    primaryCrop: "● ಪ್ರಮುಖ ಬೆಳೆ",
    monitoredLive: "✓ ಸಕ್ರಿಯ ಬೆಳೆ",
    setPrimaryCropBtn: "ಪ್ರಮುಖ ಬೆಳೆಯಾಗಿಸಿ",
    
    locationSelectTitle: "ಸ್ಥಳ ಆಯ್ಕೆ ಮಾಡಿ",

    navOverview: "ಮುಖ್ಯ ಪುಟ",
    navScan: "ರೋಗ ಪರೀಕ್ಷೆ",
    navRisk: "ರೋಗ ಎಚ್ಚರಿಕೆ",
    navAlerts: "ಸಂದೇಶಗಳು",
    navNodes: "ಸಂವೇದಕಗಳು",
    navAnalytics: "ವರದಿ",
    navSettings: "ಸೆಟ್ಟಿಂಗ್ಸ್",
    demoScenarioLabel: "ಡೆಮೊ ಪರಿಸ್ಥಿತಿ:",
    localOnlineLabel: "ಸಕ್ರಿಯ · ಆನ್‌ಲೈನ್",
    
    kisanAiBotTitle: "🤖 ರೈತ AI ಧ್ವನಿ ಬಾಟ್",
    kisanAiBotSub: "ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ಪ್ರಶ್ನೆ ಕೇಳಿ",
    askPlaceholder: "ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮೈಕ್ ಒತ್ತಿ...",
    sendBtn: "ಕಳುಹಿಸಿ",
    micSpeakBtn: "🎙️ ಮಾತನಾಡಿ",
    quickPromptsTitle: "ತಕ್ಷಣದ ಪ್ರಶ್ನೆಗಳು:",
    askMoisturePrompt: "ನನ್ನ ಜಮೀನಿಗೆ ನೀರಿನ ಅಗತ್ಯವಿದೆಯೇ?",
    askDiseasePrompt: "ನನ್ನ ಬೆಳೆಯ ರೋಗದ ಸ್ಥಿತಿ ಏನು?",
    askHardwarePrompt: "ಸಂವೇದಕಗಳು ಸರಿಯಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತಿವೆಯೇ?",
    askWeatherPrompt: "ಇಂದು ಮಳೆ ಬರುತ್ತದೆಯೇ?",
    
    // Risk View Labels
    riskViewTitle: "🌾 ಬೆಳೆ ರೋಗ ಎಚ್ಚರಿಕೆ ಮಾದರಿ",
    riskViewSub: "ಹವಾಮಾನದ ಆಧಾರದ ಮೇಲೆ ರೋಗದ ಮುನ್ಸೂಚನೆ",
    currentRiskTierLabel: "ಪ್ರಸ್ತುತ ರೋಗದ ಅಪಾಯದ ಮಟ್ಟ (Risk Tier)",
    lastCalculatedLabel: "ಕೊನೆಯ ಲೆಕ್ಕಾಚಾರ",
    wetnessHoursLabel: "ತೇವಾಂಶದ ಗಂಟೆಗಳು",
    meanTempLabel: "ಸರಾಸರಿ ತಾಪಮಾನ (ತೇವಾಂಶದ ಸಮಯ)",
    currentDsvLabel: "ಪ್ರಸ್ತುತ ರೋಗ ಸೂಚ್ಯಂಕ (DSV)",
    accumulatedDsvLabel: "ಒಟ್ಟು ಸಂಗ್ರಹಿತ ಸೂಚ್ಯಂಕ (DSV)",
    currentSensorsLabel: "ಪ್ರಸ್ತುತ ಸಂವೇದಕಗಳ ಮಾಹಿತಿ (Sensor Readings)",
    temperatureLabel: "ತಾಪಮಾನ",
    humidityLabel: "ಗಾಳಿಯ ತೇವಾಂಶ",
    soilMoistureLabel: "ಮಣ್ಣಿನ ತೇವಾಂಶ",
    rainfallLabel: "ಮಳೆಯ ಪ್ರಮಾಣ",
    lastScanResultLabel: "ಕೊನೆಯ ಎಲೆ ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶ",
    noVisibleSymptomsText: "ಯಾವುದೇ ರೋಗದ ಲಕ್ಷಣಗಳಿಲ್ಲ (ಆರೋಗ್ಯಕರ)",
    pathogenTitle: "ರೋಗಕಾರಕ ಜೀವಿ",
    remedyActionTitle: "ಔಷಧಿ ಸಿಂಪಡಣೆ",

    // Scan View Labels
    selectCropToScanLabel: "ಪರೀಕ್ಷಿಸಲು ಬೆಳೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ:",
    chooseFileDragText: "ಎಲೆಯ ಫೋಟೋ ಆಯ್ಕೆ ಮಾಡಿ ಅಥವಾ ಇಲ್ಲಿ ಎಳೆಯಿರಿ",
    takeLivePhotoBtn: "📷 ಲೈವ್ ಕ್ಯಾಮೆರಾ ಬಳಸಿ",
    uploadFileBtn: "📁 ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    samplePresetsLabel: "ಮಾದರಿ ಎಲೆ ಪರೀಕ್ಷೆಗಳು:",
    healthyPresetText: "ಆರೋಗ್ಯಕರ ಎಲೆ",
    earlyBlightPresetText: "ಬ್ಲೈಟ್ ರೋಗ",
    blurryPresetText: "ಮಸುಕಾದ ಫೋಟೋ",

    // Scan History
    scanHistoryTitle: "📜 ಎಲೆ ಪರೀಕ್ಷೆಗಳ ಇತಿಹಾಸ (6 ತಿಂಗಳ ಸುರಕ್ಷಿತ ವರದಿ)",
    autoDeleteNotice: "ℹ️ 6 ತಿಂಗಳಿಗಿಂತ ಹಳೆಯ ವರದಿಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಅಳಿಸಲ್ಪಡುತ್ತವೆ.",
    deleteRecordBtn: "ಅಳಿಸಿ",
    clearHistoryBtn: "ಎಲ್ಲಾ ವರದಿ ಅಳಿಸಿ",
    noScanHistoryText: "ಇನ್ನೂ ಯಾವುದೇ ಪರೀಕ್ಷೆಯು ಸಂಗ್ರಹವಾಗಿಲ್ಲ.",

    // Alerts View
    alertsHeader: "ಸಂದೇಶಗಳು ಮತ್ತು ಸೂಚನೆಗಳು",
    unreadAlertsNotice: "ಓದದ ಸಂದೇಶಗಳಿವೆ",
    allAlertsReviewed: "ಎಲ್ಲಾ ಸಂದೇಶಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
    markAllReadBtn: "ಎಲ್ಲವನ್ನೂ ಓದಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ",
    markAsReadBtn: "ಓದಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ",
    noAlertsToShow: "ಯಾವುದೇ ಸಂದೇಶಗಳಿಲ್ಲ",
    filterAll: "ಎಲ್ಲಾ",
    filterUnread: "ಓದದಿರುವುದು",
    priorityHigh: "ಹೆಚ್ಚಿನ ಆದ್ಯತೆ",
    priorityAttention: "ಗಮನ ಕೊಡಿ",
    priorityInfo: "ಮಾಹಿತಿ",
    priorityLevelsTitle: "ಆದ್ಯತೆಯ ಮಟ್ಟ",
    highPriorityDesc: "ತಕ್ಷಣ ಜಮೀನು ಪರಿಶೀಲಿಸಿ.",
    attentionDesc: "ಮೇಲ್ವಿಚಾರಣೆ ಅಗತ್ಯವಿದೆ.",
    infoDesc: "ಸಾಮಾನ್ಯ ವ್ಯವಸ್ಥೆಯ ಮಾಹಿತಿ.",

    // Nodes View
    nodesHeader: "ಸಂವೇದಕಗಳು",
    nodesSub: "ವ್ಯವಸ್ಥೆಯ ರಚನೆ: ESP32 ಸಂವೇದಕಗಳು → ವೈ-ಫೈ → ಫೀಲ್ಡ್ ಹಬ್",
    localArchTitle: "ಸ್ಥಳೀಯ ನೆಟ್‌ವರ್ಕ್ ರಚನೆ",
    fieldHubTitle: "ಫೀಲ್ಡ್ ಹಬ್ (Raspberry Pi 4)",
    onlineStatus: "ಸಕ್ರಿಯ (Online)",
    offlineStatus: "ನಿಷ್ಕ್ರಿಯ (Offline)",
    noInternetRequired: "ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿಲ್ಲ. ಸ್ಥಳೀಯ ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲೇ ಕೆಲಸ ಮಾಡುತ್ತದೆ.",
    batteryLabel: "ಬ್ಯಾಟರಿ",
    sensorFailurePolicyTitle: "ಸಂವೇದಕ ದೋಷ ನೀತಿ:",
    sensorFailurePolicyDesc: "ಸಂವೇದಕ ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡರೆ ಹಿಂದಿನ ಮಾಹಿತಿಯನ್ನು ಬಳಸುವುದಿಲ್ಲ.",

    // Analytics View
    analyticsHeader: "ಜಮೀನು ಮತ್ತು ಬೆಳೆ ವರದಿಗಳು",
    analyticsSub: "Raspberry Pi ನಿಂದ ಸಂಗ್ರಹಿಸಿದ ದಿನನಿತ್ಯದ ಮಾಹಿತಿ ಮತ್ತು ವರದಿಗಳು",
    exportCsvBtn: "📥 CSV ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    tabLive7Day: "📊 7-ದಿನಗಳ ವರದಿ",
    tabWeekly: "📅 ವಾರಾಂತ್ಯದ ವರದಿ",
    tabMonthly: "🌾 ಮಾಸಿಕ ಬೆಳೆ ವರದಿ",
    currentDsvStat: "ಪ್ರಸ್ತುತ DSV",
    peakDsvStat: "ಗರಿಷ್ಠ DSV",
    avgTempStat: "ಸರಾಸರಿ ತಾಪಮಾನ",
    lowSoilDaysStat: "ಕಡಿಮೆ ತೇವಾಂಶದ ದಿನಗಳು",

    settingsTitle: "⚙️ ಜಮೀನು ಸೆಟ್ಟಿಂಗ್ಸ್",
    cropSelectHeading: "ಬೆಳೆಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ",
    selectAllCrops: "ಎಲ್ಲಾ ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡಿ",
    scenarioHeading: "ಡೆಮೊ ಪರಿಸ್ಥಿತಿ ಆಯ್ಕೆ ಮಾಡಿ",
    saveSettingsBtn: "ಸೆಟ್ಟಿಂಗ್ಸ್ ಉಳಿಸಿ",
    settingsSavedToast: "✅ ಸೆಟ್ಟಿಂಗ್ಸ್ ನವೀಕರಿಸಲಾಗಿದೆ!",

    // OpenCV Integration Pipeline & Tech Card
    openCvCardTitle: "OPENCV",
    openCvCardSubtitle: "ಕಂಪ್ಯೂಟರ್ ವಿಷನ್ ಮತ್ತು ಇಮೇಜ್ ಪ್ರಿಪ್ರೊಸೆಸಿಂಗ್",
    openCvCardDesc: "Checks image quality and prepares crop images before Edge-AI inference.",
    openCvPipelineTitle: "📸 OpenCV ಮತ್ತು TensorFlow Lite AI ತಂತ್ರಜ್ಞಾನ",
    stepCameraTitle: "📷 CROP CAMERA",
    stepCameraDesc: "Crop Image Capture",
    stepOpenCvTitle: "🔍 OPENCV",
    stepOpenCvDesc: "Image Processing & Quality Check",
    stepTfliteTitle: "🧠 TENSORFLOW LITE",
    stepTfliteDesc: "AI Inference",
    stepDetectionTitle: "🌱 DETECTION",
    stepDetectionDesc: "Disease / Pest Analysis",
    stepAdvisoryTitle: "💡 ADVISORY",
    stepAdvisoryDesc: "Explainable Recommendation",

    selectPumpTimerDuration: "⏱️ ಪಂಪ್ ಟೈಮರ್ ಅವಧಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ:",
    add5Min: "➕ +5 ನಿಮಿಷ ಸೇರಿಸಿ",
    stopPumpNow: "⏹️ ಪಂಪ್ ಈಗಲೇ ಆಫ್ ಮಾಡಿ",
    customEditTimer: "ಮ್ಯಾನುವಲ್ ಟೈಮರ್ ಎಡಿಟ್:",
    minShort: "ನಿ",
    turnPumpOnTimerTemplate: "ಮೋಟಾರ್ ಆನ್ ಮಾಡಿ ({mins}-ನಿಮಿಷದ ಟೈಮರ್)",
    decrease1Min: "1 ನಿಮಿಷ ಕಡಿಮೆ ಮಾಡಿ",
    increase1Min: "1 ನಿမိಷ ಹೆಚ್ಚಿಸಿ",
    pumpRunningCountdown: "🚰 ಮೋಟಾರ್ ಆನ್ ಆಗಿದೆ · ಕೌಂಟ್‌ಡೌನ್ ಚಾಲನೆಯಲ್ಲಿದೆ",
    simulateFault: "ಸಂವೇದಕ ದೋಷ ಪರೀಕ್ಷಿಸಿ ⚠️",
    resetHardwareOk: "ಹಾರ್ಡ್‌ವೇರ್ ಸರಿಪಡಿಸಿ ✅",
    scansSaved: "ಸ್ಕ್ಯಾನ್‌ಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ",
    tapCropToSetPrimary: "ಮುಖ್ಯ ಬೆಳೆಯಾಗಿ ಹೊಂದಿಸಲು ಕೆಳಗಿನ ಯಾವುದೇ ಬೆಳೆಯ ಕಾರ್ಡ್‌ಗೆ ಟ್ಯಾಪ್ ಮಾಡಿ",
    activeMonitored: "✅ ಸಕ್ರಿಯವಾಗಿ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಲಾಗಿದೆ",
    diseaseModelLabel: "ರೋಗದ ಮಾಡೆಲ್:",
    rainForecastProb: "ಮಳೆ ಮುನ್ಸೂಚನೆ: {prob}% ಸಂಭವನೀಯತೆ",
    snapLivePhotosHint: "ಲೈವ್ ಫೋಟೋಗಳನ್ನು ತೆಗೆಯಿರಿ ಅಥವಾ ವಿಶ್ಲೇಷಣೆಗಾಗಿ 1 ರಿಂದ 5 ಫೋಟೋಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    selectMultiplePhotosTip: "💡 ಸಲಹೆ: ನಿಮ್ಮ ಗ್ಯಾಲರಿಯಿಂದ ನೀವು ಒಂದೇ ಬಾರಿಗೆ ಹಲವು ಫೋಟೋಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಬಹುದು!",
    presetHealthySub: "ಆರೋಗ್ಯಕರ ಎಲೆ",
    presetBlightSub: "ಅಲ್ಟರ್ನೇರಿಯಾ ರೋಗ",
    presetBlurrySub: "ಮಸುಕಾದ ಫೋಟೋ ಮರುಚಾಲನೆ",

    scenarioNormalTitle: "ಸಾಮಾನ್ಯ ಪರಿಸ್ಥಿತಿ (ನಾರ್ಮಲ್)",
    scenarioNormalDesc: "ಕಡಿಮೆ ಅಪಾಯ, ಎಲ್ಲಾ ಸಂವೇದಕಗಳು ಸಕ್ರಿಯ, ನೀರಿನ ಅಗತ್ಯವಿಲ್ಲ",
    scenarioBuildingTitle: "ರೋಗದ ಅಪಾಯ ಹೆಚ್ಚುತ್ತಿದೆ",
    scenarioBuildingDesc: "DSV ಸುಚ್ಯಂಕ ಹೆಚ್ಚುತ್ತಿದೆ, ರೋಗದ ಸಾಧ್ಯತೆ ಹೆಚ್ಚುತ್ತಿದೆ",
    scenarioHighTitle: "ಹೆಚ್ಚಿನ ರೋಗದ ಅಪಾಯ",
    scenarioHighDesc: "ಅರ್ಲಿ ಬ್ಲೈಟ್ ರೋಗಕ್ಕೆ ಸೂಕ್ತ ವಾತಾವರಣ",
    scenarioSymptomsHighTitle: "ಲಕ್ಷಣಗಳು + ಹೆಚ್ಚಿನ ಅಪಾಯ",
    scenarioSymptomsHighDesc: "ಹೆಚ್ಚಿನ ಆದ್ಯತೆ — ಎಲೆಗಳ ಮೇಲೆ ರೋಗದ ಲಕ್ಷಣಗಳು ಪತ್ತೆಯಾಗಿವೆ",
    scenarioSensorFailureTitle: "ಸಂವೇದಕ ದೋಷದ ಸ್ಥಿತಿ",
    scenarioSensorFailureDesc: "ಮಣ್ಣಿನ ತೇವಾಂಶ ಸಂವೇದಕ ಆಫ್‌ಲೈನ್, ನೀರು ಹಾಯಿಸುವುದನ್ನು ತಡೆಯಲಾಗಿದೆ",
    scenarioPoorImageTitle: "ಮಸುಕಾದ ಫೋಟೋ ಸ್ಥಿತಿ",
    scenarioPoorImageDesc: "ಫೋಟೋ ಮಸುಕಾಗಿರುವುದರಿಂದ ಪರೀಕ್ಷೆ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ",
    activeLabel: "● ಸಕ್ರಿಯ",

    edgeAiSectionTitle: "🔍 ಸಂವೇದಕ ಎಐ ಮತ್ತು ಕಂಪ್ಯೂಟರ್ ವಿಷನ್ ಸಂರಚನೆ",
    openCvPrepLayer: "ಪೂರ್ವ ಸಂಸ್ಕರಣಾ ಹಂತ",
    tfLiteInferenceLayer: "ಎಐ ತೀರ್ಮಾನ ಹಂತ",
    tfLiteClassifier: "ಎಡ್ಜ್ ನ್ಯೂರಲ್ ವರ್ಗೀಕರಣ",
    tfLiteDesc: "Raspberry Pi ಮುಖ್ಯ ಹಬ್‌ನಲ್ಲಿ 224x224 ಎಲೆಯ ಫೋಟೋದ ಮೇಲೆ ನೇರವಾಗಿ ಎಐ ರೋಗ ವಿಶ್ಲೇಷಣೆ ನಡೆಸುತ್ತದೆ.",
    pipelineFlowHeader: "ಎಐ ಪ್ರಕ್ರಿಯೆ ಅನುಕ್ರಮ:",
    pipelineCropCamera: "📷 CROP CAMERA",
    pipelineDetection: "🌱 ರೋಗ ಪತ್ತೆ",
    pipelineAdvisory: "💡 ಸಲಹೆ",
    systemActionsTitle: "🚨 ಸಿಸ್ಟಮ್ ಕ್ರಮಗಳು ಮತ್ತು ಮರುಹೊಂದಿಕೆ",
    fullSystemResetTitle: "ಸಂಪೂರ್ಣ ಸಿಸ್ಟಮ್ ಮರುಹೊಂದಿಸುವಿಕೆ",
    fullSystemResetDesc: "ಉಳಿಸಿದ ಎಲ್ಲಾ ಬೆಳೆಯ ಡೇಟಾ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಅಳಿಸಿ ಮರುಹೊಂದಿಸಿ",
    fullResetBtn: "🔄 ಸಂಪೂರ್ಣ ಮರುಹೊಂದಿಸಿ",

    scanThumbnailAlt: "ಎಲೆಯ ಫೋಟೋ",
    confLabel: "ಖಚಿತತೆ",

    avgTempHum: "ಸರಾಸರಿ ತಾಪಮಾನ / ತೇವಾಂಶ",
    totalRainfallLabel: "ಒಟ್ಟು ಮಳೆ",
    wetnessHoursStatLabel: "ತೇವಾಂಶದ ಗಂಟೆಗಳು",
    irrigationCyclesLabel: "ನೀರು ಹಾಯಿಸಿದ ಸರದಿ",
    estimatedHarvestYield: "ಅಂದಾಜು ಬೆಳೆ ಇಳುವರಿ",
    healthyScansLabel: "ಆರೋಗ್ಯಕರ ಸ್ಕ್ಯಾನ್:",
    totalScansLabel: "ಒಟ್ಟು ಸ್ಕ್ಯಾನ್:",
    rainfallLabelShort: "ಮಳೆ:",
    detailedScanReportTitle: "ವಿವರವಾದ ಎಐ ವರದಿ",
    targetedDosageTitle: "ಔಷಧಿ ಪ್ರಮಾಣ ಮತ್ತು ಸಮಯ",
    realtimeBiometricsDesc: "ESP32 ಮತ್ತು OpenCV ನಿಂದ ನೇರ ಡೇಟಾ",
    dayLabel: "ದಿನ",
    todayLabel: "ಇಂದು",
    riskLabel: "ಅಪಾಯ",
  },
  
  en: {
    appTitle: "Kisan Smart Farming Assistant",
    appSubtitle: "Live Field & Crop Command Center",
    selectLanguage: "Select Language",
    scanLeafHeader: "📸 Instant Crop Leaf Scanner",
    scanLeafSubtitle: "Upload or capture a leaf photo to diagnose diseases instantly & get remedies",
    tapToScan: "📁 Upload Leaf Photo",
    openCamera: "📷 Use Live Camera",
    rescanLeaf: "🔄 Scan Another Leaf",
    scanning: "Diagnosing Leaf Image...",
    scanResultTitle: "Diagnostic Result",
    healthyLeaf: "Leaf is Healthy ✅",
    healthyLeafDesc: "No symptoms detected. Maintain regular field monitoring.",
    diseaseDetected: "🚨 Disease Detected: Tomato Early Blight",
    earlyBlightName: "Tomato Early Blight (Alternaria solani)",
    earlyBlightRemedy: "Remedy: Spray Mancozeb 75% WP @ 2g/liter of water after morning dew.",
    lateBlightName: "Potato Late Blight (Phytophthora infestans)",
    lateBlightRemedy: "Remedy: Spray Copper Oxychloride @ 3g/liter water immediately.",
    listenAudio: "🔊 Listen Audio Explanation",
    listening: "Speaking...",
    stopAudio: "⏹️ Stop Audio",
    kisanVoiceTitle: "Kisan AI Voice Assistant",
    kisanVoiceSub: "Speak & Listen in real-time",
    
    soilMoistureTitle: "💧 Soil Moisture & Water Pump",
    soilDryAlert: "Soil is Dry (22%) — Crop Irrigation Required! 🚰",
    soilOptimal: "Soil Moisture Optimal (56%) — No Water Needed 👍",
    turnPumpOn: "🚰 Turn Pump ON",
    pumpRunning: "✅ Pump Currently Running",
    
    weatherTitle: "🌦️ Weather & Rain Forecast",
    rainExpected: "Rain Expected in 2-3 Days (~15% prob) 🌧️",
    noRain: "Sunny Today (29.2°C) ☀️",
    livePuneWeather: "IMD Regional Weather Station",
    
    hardwareTitle: "⚙️ Hardware & Sensor Health",
    hardwareOk: "All RPi & ESP32 Sensors Online & Healthy ✅",
    hardwareFault: "🚨 Hardware Fault: Optical Rain Sensor Cable Offline!",
    hardwareFaultDesc: "Check optical rain sensor wire connection.",
    
    activeCropsTitle: "🌾 Your 5 Active Monitored Crops (Live Sync)",
    primaryCrop: "● PRIMARY MONITORED",
    monitoredLive: "✓ MONITORED LIVE",
    setPrimaryCropBtn: "Set as Primary Crop",
    
    locationSelectTitle: "Select Farm Location",

    navOverview: "Overview",
    navScan: "Leaf Scan",
    navRisk: "Disease Risk",
    navAlerts: "Alerts",
    navNodes: "Sensors",
    navAnalytics: "Reports",
    navSettings: "Settings",
    demoScenarioLabel: "Demo Scenario:",
    localOnlineLabel: "Local · Online",
    
    kisanAiBotTitle: "🤖 Kisan AI Voice & Text Bot",
    kisanAiBotSub: "Type or speak any farming question",
    askPlaceholder: "Type question or tap mic to speak...",
    sendBtn: "Send",
    micSpeakBtn: "🎙️ Speak",
    quickPromptsTitle: "Quick Questions:",
    askMoisturePrompt: "Does my farm need water right now?",
    askDiseasePrompt: "What is my crop disease status?",
    askHardwarePrompt: "Are all hardware sensors working?",
    askWeatherPrompt: "Will it rain today or tomorrow?",
    
    // Risk View Labels
    riskViewTitle: "🌾 Disease Risk Epidemiological Model",
    riskViewSub: "Environmental conditions and DSV accumulation",
    currentRiskTierLabel: "CURRENT RISK TIER",
    lastCalculatedLabel: "Last calculated",
    wetnessHoursLabel: "Wetness-risk hours",
    meanTempLabel: "Mean temp (wet periods)",
    currentDsvLabel: "Current DSV",
    accumulatedDsvLabel: "Accumulated DSV",
    currentSensorsLabel: "CURRENT SENSOR READINGS",
    temperatureLabel: "Temperature",
    humidityLabel: "Humidity",
    soilMoistureLabel: "Soil moisture",
    rainfallLabel: "Rainfall",
    lastScanResultLabel: "LAST PLANT SCAN RESULT",
    noVisibleSymptomsText: "No visible symptoms",
    pathogenTitle: "Causal Pathogen",
    remedyActionTitle: "Recommended Action & Spray",

    // Scan View Labels
    selectCropToScanLabel: "SELECT PLANT / CROP TO SCAN:",
    chooseFileDragText: "Choose File or Drag Leaf Photo",
    takeLivePhotoBtn: "📷 Take Live Photo",
    uploadFileBtn: "📁 Upload File",
    samplePresetsLabel: "OR TEST WITH SAMPLE LEAF PRESETS:",
    healthyPresetText: "Healthy Leaf",
    earlyBlightPresetText: "Early Blight",
    blurryPresetText: "Blurry Leaf",

    // Scan History
    scanHistoryTitle: "📜 Leaf Scan History & Reports (6-Month Auto-Saved)",
    autoDeleteNotice: "ℹ️ Records older than 6 months (180 days) are automatically purged.",
    deleteRecordBtn: "Delete",
    clearHistoryBtn: "Clear History",
    noScanHistoryText: "No scan records saved yet. Perform a scan above to save results.",

    // Alerts View
    alertsHeader: "Alerts & Notices",
    unreadAlertsNotice: "unread alert(s) require attention",
    allAlertsReviewed: "All alerts reviewed",
    markAllReadBtn: "Mark all read",
    markAsReadBtn: "Mark as read",
    noAlertsToShow: "No alerts to show",
    filterAll: "All",
    filterUnread: "Unread",
    priorityHigh: "High Priority",
    priorityAttention: "Attention",
    priorityInfo: "Info",
    priorityLevelsTitle: "Priority levels",
    highPriorityDesc: "Immediate field inspection recommended.",
    attentionDesc: "Something requires monitoring or action.",
    infoDesc: "Normal system updates and notices.",

    // Nodes View
    nodesHeader: "Field Nodes",
    nodesSub: "System architecture: ESP32 nodes → Local Wi-Fi → Field Hub (Raspberry Pi)",
    localArchTitle: "Local Network Architecture",
    fieldHubTitle: "Field Hub (Raspberry Pi 4)",
    onlineStatus: "Online",
    offlineStatus: "Offline",
    noInternetRequired: "Internet connection is not required for core operation.",
    batteryLabel: "Battery",
    sensorFailurePolicyTitle: "Sensor failure policy:",
    sensorFailurePolicyDesc: "If a sensor disconnects, its last reading is not used.",

    // Analytics View
    analyticsHeader: "Field & Crop Analytics Reports",
    analyticsSub: "Daily telemetry logged by your Raspberry Pi edge hub, calculated into weekly trends and monthly crop reports.",
    exportCsvBtn: "📥 Export Telemetry (.CSV)",
    tabLive7Day: "📊 7-Day Live Trends",
    tabWeekly: "📅 Weekly Reports",
    tabMonthly: "🌾 Monthly Crop Health",
    currentDsvStat: "Current DSV",
    peakDsvStat: "Peak DSV",
    avgTempStat: "Avg. Temp",
    lowSoilDaysStat: "Low Soil Days",

    settingsTitle: "⚙️ Farm & Crop Settings",
    cropSelectHeading: "Select Managed Crops",
    selectAllCrops: "Select All 5 Crops",
    scenarioHeading: "Select Simulation Scenario",
    saveSettingsBtn: "Save Settings",
    settingsSavedToast: "✅ Settings Updated Successfully!",

    // OpenCV Integration Pipeline & Tech Card
    openCvCardTitle: "OPENCV",
    openCvCardSubtitle: "Computer Vision & Image Preprocessing",
    openCvCardDesc: "Checks image quality and prepares crop images before Edge-AI inference.",
    openCvPipelineTitle: "📸 OpenCV & TensorFlow Lite AI Detection Pipeline",
    stepCameraTitle: "📷 CROP CAMERA",
    stepCameraDesc: "Crop Image Capture",
    stepOpenCvTitle: "🔍 OPENCV",
    stepOpenCvDesc: "Image Processing & Quality Check",
    stepTfliteTitle: "🧠 TENSORFLOW LITE",
    stepTfliteDesc: "AI Inference",
    stepDetectionTitle: "🌱 DETECTION",
    stepDetectionDesc: "Disease / Pest Analysis",
    stepAdvisoryTitle: "💡 ADVISORY",
    stepAdvisoryDesc: "Explainable Recommendation",

    selectPumpTimerDuration: "⏱️ Select Pump Timer Duration:",
    add5Min: "➕ Add +5 Min",
    stopPumpNow: "⏹️ Turn OFF Pump Now",
    customEditTimer: "Custom Edit Timer (Manual):",
    minShort: "Min",
    turnPumpOnTimerTemplate: "Turn Pump ON ({mins}-Min Timer)",
    decrease1Min: "Decrease 1 Min",
    increase1Min: "Increase 1 Min",
    pumpRunningCountdown: "🚰 PUMP RUNNING · COUNTDOWN",
    simulateFault: "Simulate Sensor Fault ⚠️",
    resetHardwareOk: "Reset Hardware OK ✅",
    scansSaved: "Scans Saved",
    tapCropToSetPrimary: "Tap any crop card below to instantly set it as Primary Monitored Crop across the website",
    activeMonitored: "✅ ACTIVE MONITORED",
    diseaseModelLabel: "Disease Model:",
    rainForecastProb: "Rain Forecast: {prob}% probability",
    snapLivePhotosHint: "Snap live photos or select 1 to 5 plant angle photos for instant analysis",
    selectMultiplePhotosTip: "💡 Tip: You can select multiple leaf photos from your phone/PC gallery at once!",
    presetHealthySub: "Healthy Leaf",
    presetBlightSub: "Early Blight Disease",
    presetBlurrySub: "Blurry Retake Alert",

    scenarioNormalTitle: "Normal Conditions",
    scenarioNormalDesc: "Low risk, all sensors online, no irrigation needed",
    scenarioBuildingTitle: "Risk Building",
    scenarioBuildingDesc: "DSV accumulating, conditions trending toward HIGH",
    scenarioHighTitle: "High Disease Risk",
    scenarioHighDesc: "Conditions favorable for Early Blight",
    scenarioSymptomsHighTitle: "Symptoms + High Risk",
    scenarioSymptomsHighDesc: "High priority — visible symptoms detected",
    scenarioSensorFailureTitle: "Sensor Failure",
    scenarioSensorFailureDesc: "Soil moisture offline, irrigation withheld",
    scenarioPoorImageTitle: "Poor Image Quality",
    scenarioPoorImageDesc: "Camera scan returned insufficient evidence",
    activeLabel: "● Active",

    edgeAiSectionTitle: "🔍 Edge AI & Computer Vision Stack",
    openCvPrepLayer: "Preprocessing Layer",
    tfLiteInferenceLayer: "AI Inference Layer",
    tfLiteClassifier: "Edge Neural Classifier",
    tfLiteDesc: "Executes multi-crop disease classification inference on preprocessed 224x224 leaf tensors directly on the Raspberry Pi edge hub.",
    pipelineFlowHeader: "IMPLEMENTED PIPELINE FLOW:",
    pipelineCropCamera: "📷 CROP CAMERA",
    pipelineDetection: "🌱 DETECTION",
    pipelineAdvisory: "💡 ADVISORY",
    systemActionsTitle: "🚨 System Actions",
    fullSystemResetTitle: "Full System Reset",
    fullSystemResetDesc: "Clear all stored crop data, logs, and settings to start fresh",
    fullResetBtn: "🔄 Full Reset & Refresh",

    scanThumbnailAlt: "Scan thumbnail",
    confLabel: "Conf",

    avgTempHum: "Avg Temp / Hum",
    totalRainfallLabel: "Total Rainfall",
    wetnessHoursStatLabel: "Wetness Hours",
    irrigationCyclesLabel: "Irrigation Cycles",
    estimatedHarvestYield: "Estimated Harvest Yield",
    healthyScansLabel: "Healthy Scans:",
    totalScansLabel: "Total Scans:",
    rainfallLabelShort: "Rainfall:",
    detailedScanReportTitle: "Detailed AI Scan Report",
    targetedDosageTitle: "Targeted Fungicide Dosage & Interval",
    realtimeBiometricsDesc: "Real-time biometrics from ESP32 & OpenCV Edge Vision",
    dayLabel: "Day",
    todayLabel: "Today",
    riskLabel: "Risk",
  }
};

export const POPULAR_LOCATIONS = [
  { name: 'Pune District, Maharashtra', coords: '18.5204° N, 73.8567° E', lat: 18.5204, lng: 73.8567, lang: 'mr' as Language },
  { name: 'Belagavi / Belgaum, Karnataka', coords: '15.8257° N, 74.5133° E', lat: 15.8257, lng: 74.5133, lang: 'kn' as Language },
  { name: 'Nashik District, Maharashtra', coords: '19.9975° N, 73.7898° E', lat: 19.9975, lng: 73.7898, lang: 'mr' as Language },
  { name: 'Kolhapur District, Maharashtra', coords: '16.7050° N, 74.2433° E', lat: 16.7050, lng: 74.2433, lang: 'mr' as Language },
  { name: 'Solapur District, Maharashtra', coords: '17.6599° N, 75.9064° E', lat: 17.6599, lng: 75.9064, lang: 'mr' as Language },
  { name: 'Bengaluru Rural, Karnataka', coords: '12.9716° N, 77.5946° E', lat: 12.9716, lng: 77.5946, lang: 'kn' as Language },
  { name: 'Hubballi / Hubli, Karnataka', coords: '15.3647° N, 75.1240° E', lat: 15.3647, lng: 75.1240, lang: 'kn' as Language },
  { name: 'Ludhiana / Punjab', coords: '30.9010° N, 75.8573° E', lat: 30.9010, lng: 75.8573, lang: 'hi' as Language },
];

export function detectLanguageFromLocation(locationName: string, lat?: number, lng?: number): Language {
  const loc = locationName.toLowerCase();

  // 1. Text keyword matching for Karnataka (Kannada)
  const knKeywords = [
    'karnataka', 'kannada', 'bengaluru', 'bangalore', 'belagavi', 'belgaum',
    'hubballi', 'hubli', 'dharwad', 'mysuru', 'mysore', 'kalaburagi', 'gulbarga',
    'mangalore', 'mangaluru', 'udupi', 'tumakuru', 'shivamogga', 'shimoga',
    'ballari', 'bellary', 'davangere', 'bagalkot', 'vijayapura', 'bijapur',
    'bidar', 'raichur', 'koppal', 'gadag', 'haveri', 'uttara kannada', 'dakshina kannada',
    'chikkamagaluru', 'hassan', 'kodagu', 'mandya', 'chamarajanagar', 'chikkaballapur',
    'kolar', 'ramanagara', 'yadgir'
  ];

  // 2. Text keyword matching for Maharashtra (Marathi)
  const mrKeywords = [
    'maharashtra', 'marathi', 'pune', 'mumbai', 'nashik', 'satara', 'kolhapur',
    'solapur', 'sangli', 'ahmednagar', 'aurangabad', 'sambhaji', 'nagpur', 'thane',
    'palghar', 'ratnagiri', 'sindhudurg', 'latur', 'nanded', 'osmanabad', 'dharashiv',
    'beed', 'jalna', 'parbhani', 'hingoli', 'buldhana', 'akola', 'washim', 'amravati',
    'yavatmal', 'wardha', 'bhandara', 'gondia', 'gadchiroli', 'dhule', 'nandurbar', 'jalgaon'
  ];

  // 3. Text keyword matching for North / Central India (Hindi)
  const hiKeywords = [
    'delhi', 'uttar pradesh', 'punjab', 'haryana', 'madhya pradesh', 'rajasthan',
    'bihar', 'jharkhand', 'chhattisgarh', 'himachal', 'uttarakhand', 'ludhiana', 'jaipur', 'bhopal', 'lucknow'
  ];

  if (knKeywords.some(kw => loc.includes(kw))) {
    return 'kn';
  }
  if (mrKeywords.some(kw => loc.includes(kw))) {
    return 'mr';
  }
  if (hiKeywords.some(kw => loc.includes(kw))) {
    return 'hi';
  }

  // 4. GPS Coordinate Bounding Box Fallback (if text reverse-geocoding is generic)
  if (typeof lat === 'number' && typeof lng === 'number') {
    // Karnataka geographic bounds (~11.5°N - 18.5°N, ~74.0°E - 78.5°E)
    if (lat >= 11.5 && lat <= 18.5 && lng >= 74.0 && lng <= 78.5) {
      return 'kn';
    }
    // Maharashtra geographic bounds (~15.6°N - 22.2°N, ~72.6°E - 80.9°E)
    if (lat >= 15.6 && lat <= 22.2 && lng >= 72.6 && lng <= 80.9) {
      return 'mr';
    }
    // North India bounds
    if (lat > 22.2) {
      return 'hi';
    }
  }

  return 'mr';
}
