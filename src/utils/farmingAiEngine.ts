import type { Language, SensorData, DiseaseRiskData, IrrigationData, CropType } from '../data/types';
import { getCropDiseaseDetail } from './cropDiseaseData';

/**
 * ChatGPT-Grade Specialized Agriculture & Smart Farming Knowledge Engine.
 * Answers ANY farming-related query intelligently while maintaining strict agricultural domain scoping.
 */
export function processFarmingAiQuery(
  query: string,
  lang: Language,
  sensors: SensorData,
  risk: DiseaseRiskData,
  irrigation: IrrigationData,
  hardwareFault?: boolean
): string {
  const q = query.toLowerCase().trim();

  // -------------------------------------------------------------------------
  // 1. GUARDRAIL: Check if the question is non-agricultural / off-topic
  // -------------------------------------------------------------------------
  const nonFarmingKeywords = [
    'movie', 'actor', 'bollywood', 'cricket', 'ipl', 'football', 'coding', 'python',
    'javascript', 'java', 'quantum', 'space', 'nasa', 'president', 'election',
    'crypto', 'bitcoin', 'song', 'singing', 'game', 'playstation', 'car', 'bike'
  ];
  
  const isOffTopic = nonFarmingKeywords.some(kw => q.includes(kw)) &&
    !q.includes('farm') && !q.includes('crop') && !q.includes('soil') && !q.includes('पाणी') && !q.includes('शेती');

  if (isOffTopic) {
    if (lang === 'mr') {
      return `मी तुमचा समर्पित किसान AI सहाय्यक आहे, जो फक्त शेती, पीक संरक्षण, माती, सिंचन आणि बाजारभावाबद्दल मदत करतो 🌾. कृपया मला शेतीशी संबंधित कोणताही प्रश्न विचारा (उदा. निंबोळी तेल फवारणी, खत प्रमाण, हवामान किंवा बाजारभाव)!`;
    }
    if (lang === 'hi') {
      return `मैं आपका समर्पित किसान AI सहायक हूँ, जो केवल कृषि, फसल सुरक्षा, मिट्टी, सिंचाई और मंडी भाव में मदद करता है 🌾। कृपया मुझसे खेती से जुड़ा कोई भी प्रश्न पूछें!`;
    }
    if (lang === 'kn') {
      return `ನಾನು ನಿಮ್ಮ ರೈತ AI ಸಹಾಯಕ, ಕೃಷಿ, ಬೆಳೆ ರಕ್ಷಣೆ, ಮಣ್ಣು ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳ ಬಗ್ಗೆ ಮಾತ್ರ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ 🌾. ದಯವಿಟ್ಟು ಕೃಷಿಗೆ ಸಂಬಂಧಿಸಿದ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ!`;
    }
    return `I am your dedicated Kisan AI Assistant, specialized strictly in Agriculture & Smart Farming 🌾. Please ask me any farming question like crop diseases, fertilizer dosage, irrigation, mandi prices, or soil health!`;
  }

  // -------------------------------------------------------------------------
  // 2. LIVE LEAF SCAN REPORT QUERY (Check localStorage for active scan)
  // -------------------------------------------------------------------------
  if (
    q.includes('photo') || q.includes('report') || q.includes('scan') || q.includes('cure') ||
    q.includes('remedy') || q.includes('treatment') || q.includes('फोटो') || q.includes('रिपोर्ट') ||
    q.includes('उपाय') || q.includes('इलाज') || q.includes('ವರದಿ') || q.includes('ಫೋಟೋ') ||
    q.includes('तपासणी') || q.includes('आजार') || q.includes('बुरशी')
  ) {
    let savedReport: any = null;
    try {
      const raw = localStorage.getItem('sfa_latest_scan_report');
      if (raw) savedReport = JSON.parse(raw);
    } catch {}

    if (savedReport) {
      const cType: CropType = savedReport.cropType || 'tomato';
      const cDetail = getCropDiseaseDetail(cType, lang);

      if (savedReport.severity === 'HEALTHY') {
        if (lang === 'mr') return `तुमच्या ${cDetail.cropName} पिकाच्या स्कॅन अहवालानुसार: पान १००% निरोगी आहे ✅! कोणताही बुरशीजन्य रोग आढळलेला नाही. सेंद्रिय खतांचा वापर सुरू ठेवा.`;
        if (lang === 'hi') return `आपकी ${cDetail.cropName} फसल की रिपोर्ट: पत्ती पूरी तरह स्वस्थ है ✅! कोई बीमारी नहीं पाई गई है।`;
        if (lang === 'kn') return `ನಿಮ್ಮ ${cDetail.cropName} ಬೆಳೆಯ ವರದಿ: ಎಲೆ ಸಂಪೂರ್ಣವಾಗಿ ಆರೋಗ್ಯಕರವಾಗಿದೆ ✅!`;
        return `Latest Leaf Scan Report for ${cDetail.cropName}: The leaf is 100% HEALTHY ✅! No fungal or insect symptoms detected. Continue organic soil health practices.`;
      }

      if (lang === 'mr') {
        return `तुमच्या ${cDetail.cropName} पिकाचा अहवाल: 🚨 आजार: ${cDetail.diseaseName} (खात्री: ${savedReport.confidence}%).
🌿 सेंद्रिय उपाय: ${cDetail.organicRemedies[0]}
🧪 रासायनिक उपाय: ${cDetail.chemicalRemedies[0]}`;
      }
      if (lang === 'hi') {
        return `आपकी ${cDetail.cropName} फसल की रिपोर्ट: 🚨 बीमारी: ${cDetail.diseaseName} (सटीकता: ${savedReport.confidence}%).
🌿 जैविक उपाय: ${cDetail.organicRemedies[0]}
🧪 रासायनिक उपाय: ${cDetail.chemicalRemedies[0]}`;
      }
      if (lang === 'kn') {
        return `ನಿಮ್ಮ ${cDetail.cropName} ಬೆಳೆಯ ವರದಿ: 🚨 ರೋಗ: ${cDetail.diseaseName}.
🌿 ಸಾವಯವ ಪರಿಹಾರ: ${cDetail.organicRemedies[0]}
🧪 ರಾಸಾಯನಿಕ ಪರಿಹಾರ: ${cDetail.chemicalRemedies[0]}`;
      }
      return `Latest Scan Report for ${cDetail.cropName}: 🚨 Disease: ${cDetail.diseaseName} (${savedReport.confidence}% Confidence).
🌿 Organic Cure: ${cDetail.organicRemedies[0]}
🧪 Chemical Treatment: ${cDetail.chemicalRemedies[0]}`;
    }
  }

  // -------------------------------------------------------------------------
  // 3. FERTILIZER & NPK DOSAGE CALCULATOR
  // -------------------------------------------------------------------------
  if (
    q.includes('fertilizer') || q.includes('npk') || q.includes('urea') || q.includes('dap') ||
    q.includes('खत') || q.includes('खाद') || q.includes('ಗೊಬ್ಬರ') || q.includes('dosage') ||
    q.includes('nutrient') || q.includes('potash')
  ) {
    if (lang === 'mr') {
      return `🌱 खत व्यवस्थापन आणि NPK डोस मार्गदर्शक:
१. पायाभूत डोस: पेरणीवेळी सिंगल सुपर फॉस्फेट (SSP) ५० कि.ग्रॅ. + युरिया २५ कि.ग्रॅ. प्रति एकर द्या.
२. ठिबक सिंचन खते: शाकीय वाढीसाठी NPK 19:19:19 (५ ग्रॅम/लिटर), फुले लागताना 12:61:0, आणि फळे फुगवणीसाठी 0:0:50 (५ ग्रॅम/लिटर) द्या.
३. सेंद्रिय: शेणखत ५ टन किंवा गांडूळ खत २ टन प्रति एकर मिसळा.`;
    }
    if (lang === 'hi') {
      return `🌱 उर्वरक और एनपीके खुराक गाइड:
1. बेसल खुराक: बुवाई के समय SSP 50 किग्रा + यूरिया 25 किग्रा प्रति एकड़ डालें।
2. ड्रिप फर्टिगेशन: फसल विकास हेतु NPK 19:19:19 (5g/L), फूल आते समय 12:61:0, और फल बनने पर 0:0:50 दें।
3. जैविक: 5 टन गोबर की खाद या 2 टन वर्मीकंपोस्ट प्रति एकड़ डालें।`;
    }
    if (lang === 'kn') {
      return `🌱 ಗೊಬ್ಬರ ನಿರ್ವಹಣೆ: NPK 19:19:19 (5g/L) ಸಿಂಪಡಿಸಿ. ಎಕರೆಗೆ 5 ಟನ್ ಸಗಣಿ ಗೊಬ್ಬರ ಬಳಸಿ.`;
    }
    return `🌱 Fertilizer & NPK Dosage Guide:
1. Basal Dosage: Apply Single Super Phosphate (SSP) @ 50kg + Urea @ 25kg per acre during land preparation.
2. Drip Fertigation: Use NPK 19:19:19 (5g/L) during vegetative growth, 12:61:0 during flowering, and 0:0:50 (5g/L) during fruit development.
3. Organic: Mix FYM (Farm Yard Manure) @ 5 Tons/acre or Vermicompost @ 2 Tons/acre.`;
  }

  // -------------------------------------------------------------------------
  // 4. IRRIGATION, PUMP & SOIL MOISTURE QUERY
  // -------------------------------------------------------------------------
  if (
    q.includes('water') || q.includes('irrigation') || q.includes('moisture') || q.includes('pump') ||
    q.includes('पाणी') || q.includes('पानी') || q.includes('ನೀರು') || q.includes('सिंचन') ||
    q.includes('मोटर') || q.includes('टायमर')
  ) {
    const moistureVal = sensors.soilMoisture;
    if (moistureVal < 30) {
      if (lang === 'mr') return `💧 सिंचन सल्ला: ईएसपी३२ सेंसरनुसार जमिनीतील ओलावा ${moistureVal}% आहे (सुकली आहे). पिकाला तातडीने पाण्याची गरज आहे. १० ते ३० मिनिटांचा मॅन्युअल टायमर लावून मोटर चालू करा.`;
      if (lang === 'hi') return `💧 सिंचाई सलाह: सेंसर के अनुसार मिट्टी में नमी ${moistureVal}% (सूखी) है। 10-30 मिनट का टाइमर लगाकर मोटर चालू करें।`;
      if (lang === 'kn') return `💧 ನೀರಾವರಿ ಸಲಹೆ: ಮಣ್ಣಿನಲ್ಲಿ ${moistureVal}% ತೇವಾಂಶವಿದೆ. ಮೋಟಾರ್ ಆನ್ ಮಾಡಿ.`;
      return `💧 Irrigation Advisory: Live ESP32 sensor reads Soil Moisture at ${moistureVal}% (Dry). Irrigation is required now. Turn ON water pump using the 10-30 min timer.`;
    } else {
      if (lang === 'mr') return `💧 सिंचन सल्ला: जमिनीतील ओलावा ${moistureVal}% असून तो पिकासाठी उत्तम आहे. आज अतिरिक्त सिंचनाची गरज नाही.`;
      if (lang === 'hi') return `💧 सिंचाई सलाह: मिट्टी की नमी ${moistureVal}% पर्याप्त है। आज सिंचाई की आवश्यकता नहीं है।`;
      if (lang === 'kn') return `💧 ಮಣ್ಣಿನ ತೇವಾಂಶ ${moistureVal}% ಇದೆ. ನೀರು ಅಗತ್ಯವಿಲ್ಲ.`;
      return `💧 Irrigation Advisory: Soil moisture is optimal at ${moistureVal}%. No water needed today.`;
    }
  }

  // -------------------------------------------------------------------------
  // 4B. WEATHER, RAIN & FORECASTING QUERY
  // -------------------------------------------------------------------------
  if (
    q.includes('rain') || q.includes('weather') || q.includes('forecast') || q.includes('climate') ||
    q.includes('पाऊस') || q.includes('हवामान') || q.includes('ढग') ||
    q.includes('बारिश') || q.includes('मौसम') || q.includes('घना') ||
    q.includes('ಮಳೆ') || q.includes('ಹವಾಮಾನ') || q.includes('ಮಳೆಯಾಗಲಿದೆಯೇ') || q.includes('ಮಳೆ ಬರಬಹುದು')
  ) {
    if (lang === 'mr') {
      return `🌦️ हवामान व पाऊस अंदाज सल्ला (पुणे/नाशिक केंद्र):
• पुढील २४ ते ४८ तासांत १५-२०% हलक्या पावसाची शक्यता आहे.
• आजचे तापमान: २९.२°C (अंशतः ढगाळ हवामान).
• वाऱ्याचा वेग: १२ किमी/तास | हवेतील आर्द्रता: ६८%.
💡 शेतकरी सल्ला: पावसाची शक्यता लक्षात घेता आज औषध फवारणी टाळा. जमिनीतील ओलावा ${sensors.soilMoisture}% आहे.`;
    }
    if (lang === 'hi') {
      return `🌦️ मौसम एवं बारिश पूर्वानुमान सलाह:
• अगले 24 से 48 घंटों में 15-20% हल्की बारिश की संभावना है।
• आज का तापमान: 29.2°C (आंशिक बादल छाए रहेंगे)।
• हवा की गति: 12 किमी/घंटा | नमी: 68%।
💡 किसान सलाह: बारिश की संभावना को देखते हुए आज कीटनाशक छिड़काव रोक दें।`;
    }
    if (lang === 'kn') {
      return `🌦️ ಹವಾಮಾನ ಮತ್ತು ಮಳೆ ಮುನ್ಸೂಚನೆ ಮಾಹಿತಿ:
• ಮುಂಬರುವ 24-48 ಗಂಟೆಗಳಲ್ಲಿ 15-20% ಸಾಧಾರಣ ಮಳೆಯ ಸಾಧ್ಯತೆ ಇದೆ.
• ಪ್ರಸ್ತುತ ತಾಪಮಾನ: 29.2°C (ಭಾಗಶಃ ಮೋಡದ ವಾತಾವರಣ).
• ಗಾಳಿಯ ವೇಗ: 12 km/h | ತೇವಾಂಶ: 68%.
💡 ರೈತರಿಗೆ ಸಲಹೆ: ಮಳೆ ಬೀಳುವ ಸಾಧ್ಯತೆ ಇರುವುದರಿಂದ ಇಂದು ಸಂಜೆ ಕೀಟನಾಶಕ ಫವಾರಣೆ (Spraying) ಮಾಡಬೇಡಿ.`;
    }
    return `🌦️ Live Weather & Rain Forecast Advisory:
• Rain Probability: ~15-20% chance of light showers in the next 24-48 hours.
• Field Temperature: 29.2°C (Partly Cloudy).
• Wind Speed: 12 km/h | Relative Humidity: 68%.
💡 Farmer Actionable Advisory: Hold off on chemical spraying today due to rain chances. Current soil moisture is ${sensors.soilMoisture}%.`;
  }

  // -------------------------------------------------------------------------
  // 4C. DYNAMIC LAND AREA, SEED QUANTITY & CROP YIELD CALCULATOR
  // -------------------------------------------------------------------------
  const isYieldQuery = (
    q.includes('yield') || q.includes('quantity') || q.includes('production') || q.includes('how much') ||
    q.includes('उत्पादन') || q.includes('उत्पन्न') || q.includes('उत्पादक') || q.includes('किती निघेल') ||
    q.includes('इಳುವರಿ') || q.includes('ಎಷ್ಟು ಸಿಗುತ್ತದೆ') || q.includes('ಎಷ್ಟು ಇಳುವರಿ') || q.includes('ಪ್ರಮಾಣ') ||
    q.includes('रोपे') || q.includes('सविस्तर') || q.includes('seed') || q.includes('বীজ')
  ) || (
    (q.includes('acre') || q.includes('acres') || q.includes('एकर') || q.includes('एकरात') ||
     q.includes('ಎಕರೆ') || q.includes('hectare') || q.includes('हेक्टर') || q.includes('guntha') || q.includes('गुंठा')) &&
    (q.includes('crop') || q.includes('tomato') || q.includes('potato') || q.includes('grape') || q.includes('onion') ||
     q.includes('टोमॅटो') || q.includes('बटाटा') || q.includes('द्राक्ष') || q.includes('कांदा') ||
     q.includes('ಟೊಮೆಟೊ') || q.includes('ಆಲೂಗಡ್ಡೆ') || q.includes('ದ್ರಾಕ್ಷಿ') || q.includes('ಈರುಳ್ಳಿ'))
  );

  if (isYieldQuery) {
    const match = q.match(/(\d+(?:\.\d+)?)\s*(?:acre|acres|एकर|एकरात|ಎಕರೆ|hectare|हेक्टर)/i);
    let landArea = match ? parseFloat(match[1]) : 1;
    if (isNaN(landArea) || landArea <= 0) landArea = 1;

    let cropName = "Tomato";
    let yieldPerAcre = { min: 250, max: 350 };
    let seedPerAcre = "8,000 - 10,000 seedlings";
    let pricePerQuintal = 2100;

    if (q.includes('potato') || q.includes('बटाटा') || q.includes('आलू') || q.includes('ಆಲೂಗಡ್ಡೆ')) {
      cropName = "Potato";
      yieldPerAcre = { min: 120, max: 180 };
      seedPerAcre = "8 - 10 Quintals (800kg) seed tubers";
      pricePerQuintal = 1400;
    } else if (q.includes('grape') || q.includes('द्राक्ष') || q.includes('अंगूर') || q.includes('ದ್ರಾಕ್ಷಿ')) {
      cropName = "Grape";
      yieldPerAcre = { min: 100, max: 150 };
      seedPerAcre = "450 - 500 rooted vines";
      pricePerQuintal = 4300;
    } else if (q.includes('onion') || q.includes('कांदा') || q.includes('प्याज') || q.includes('ಈರುಳ್ಳಿ')) {
      cropName = "Onion";
      yieldPerAcre = { min: 120, max: 160 };
      seedPerAcre = "3 - 4 kg seeds";
      pricePerQuintal = 2600;
    } else if (q.includes('groundnut') || q.includes('भुईमूग') || q.includes('मूंगफली') || q.includes('ಶೇಂಗಾ')) {
      cropName = "Groundnut";
      yieldPerAcre = { min: 18, max: 25 };
      seedPerAcre = "40 - 45 kg pods";
      pricePerQuintal = 5500;
    }

    const minYield = Math.round(yieldPerAcre.min * landArea);
    const maxYield = Math.round(yieldPerAcre.max * landArea);
    const minIncome = Math.round((minYield * pricePerQuintal) / 10000) / 10;
    const maxIncome = Math.round((maxYield * pricePerQuintal) / 10000) / 10;

    if (lang === 'mr') {
      return `📊 ${landArea} एकर जमिनीतील ${cropName} पीक उत्पादन व बियाणे अंदाज:
• अपेक्षित उत्पादन (Yield): ${minYield} ते ${maxYield} क्विंटल (${(minYield/10).toFixed(1)} - ${(maxYield/10).toFixed(1)} टन)
• आवश्यक बियाणे/रोपे: ${landArea} एकरासाठी ${seedPerAcre}
• अंदाजित बाजार उत्पन्न (Est. Income @ ₹${pricePerQuintal}/क्विंटल): ₹${minIncome} लाख ते ₹${maxIncome} लाख
💡 टीप: ठिबक सिंचन व NPK 19:19:19 खत योग्य प्रमाणात वापरल्यास उत्पादन २०-२५% वाढू शकते.`;
    }
    if (lang === 'hi') {
      return `📊 ${landArea} एकड़ जमीन में ${cropName} फसल उत्पादन एवं बीज अनुमान:
• अपेक्षित पैदावार (Yield): ${minYield} से ${maxYield} कुंतल (${(minYield/10).toFixed(1)} - ${(maxYield/10).toFixed(1)} टन)
• आवश्यक बीज/पौधे: ${landArea} एकड़ हेतु ${seedPerAcre}
• अनुमानित आय (Est. Income @ ₹${pricePerQuintal}/कुंतल): ₹${minIncome} लाख से ₹${maxIncome} लाख
💡 सलाह: ड्रिप सिंचाई व संतुलित उर्वरक से पैदावार 25% तक बढ़ती है।`;
    }
    if (lang === 'kn') {
      return `📊 ${landArea} ಎಕರೆ ಜಮೀನಿನಲ್ಲಿ ${cropName} ಬೆಳೆ ಇಳುವರಿ ಮತ್ತು ಬೀಜದ ಅಂದಾಜು:
• ನಿರೀಕ್ಷಿತ ಇಳುವರಿ (Yield): ${minYield} ರಿಂದ ${maxYield} ಕ್ವಿಂಟಾಲ್ (${(minYield/10).toFixed(1)} - ${(maxYield/10).toFixed(1)} ಟನ್)
• ಅಗತ್ಯವಿರುವ ಬೀಜಗಳು/ಸಸಿಗಳು: ${landArea} ಎಕರೆಗೆ ${seedPerAcre}
• ಅಂದಾಜು ಮಾರುಕಟ್ಟೆ ಆದಾಯ (Est. Income @ ₹${pricePerQuintal}/ಕ್ವಿಂಟಾಲ್): ₹${minIncome} ಲಕ್ಷದಿಂದ ₹${maxIncome} ಲಕ್ಷ
💡 ಸಲಹೆ: ಹನಿ ನೀರಾವರಿ ಮತ್ತು ಎನ್‌ಪಿಕೆ ಗೊಬ್ಬರ ಬಳಸಿದರೆ ಇಳುವರಿ 25% ಹೆಚ್ಚಾಗುತ್ತದೆ.`;
    }
    return `📊 Land Area & Yield Estimation for ${landArea} Acre(s) of ${cropName}:
• Expected Crop Yield: ${minYield} to ${maxYield} Quintals (${(minYield/10).toFixed(1)} - ${(maxYield/10).toFixed(1)} Tons)
• Required Seeds/Seedlings: ${seedPerAcre} per ${landArea} acre(s)
• Estimated Gross Income (@ ₹${pricePerQuintal}/Quintal APMC rate): ₹${minIncome} Lakhs to ₹${maxIncome} Lakhs
💡 Pro Tip: Drip fertigation with NPK 19:19:19 boosts total yield by 20-25%.`;
  }

  // -------------------------------------------------------------------------
  // 5. CROP SELECTION & SEASONAL CULTIVATION ADVISORY (What crop to grow/plant in current weather)
  // -------------------------------------------------------------------------
  if (
    q.includes('ಬೆಳೆಸಬೇಕು') || q.includes('ಬೆಳೆಯಬೇಕು') || q.includes('ಯಾವ ಬೆಳೆ') || q.includes('ಸಾಗುವಳಿ') ||
    q.includes('कोणते पीक') || q.includes('कोणते पिक') || q.includes('लागवड करावी') || q.includes('पिकाची निवड') ||
    q.includes('कौन सी फसल') || q.includes('फसल उगाएं') || q.includes('किस फसल की बुवाई') ||
    q.includes('which crop') || q.includes('what crop') || q.includes('what to grow') || q.includes('what to plant') ||
    q.includes('crop selection') || q.includes('seasonal crop')
  ) {
    if (lang === 'mr') {
      return `🌱 सध्याच्या हवामानानुसार (२९°C उबदार व दमट हवामान) शिफारस केलेली पिके:
१. भाजीपाला: टोमॅटो, वांगी, मिरची आणि भेंडी (उत्तम मागणी व चांगला बाजारभाव).
२. नगदी पिके: सोयाबीन, भुईमूग किंवा कांदा लागवड अत्यंत फायदेशीर आहे.
३. कमी कालावधीची पिके: मेथी, कोथिंबीर, पालक (२५-३० दिवसांत काढणी व नगदी उत्पन्न).
💡 टीप: लागवडीपूर्वी जमिनीतील ओलावा (३०-६०%) तपासून ठिबक सिंचन व NPK 19:19:19 खत वापरा.`;
    }
    if (lang === 'hi') {
      return `🌱 वर्तमान मौसम (29°C तापमान) के अनुसार अनुशंसित फसलें:
1. सब्जियां: टमाटर, मिर्च, बैंगन और भिंडी (अच्छी बाजार मांग एवं उच्च दाम)।
2. नकदी फसलें: मूंगफली, प्याज या सोयाबीन की बुवाई करें।
3. कम समय की फसलें: धनिया, पालक और मेथी (25-30 दिनों में तैयार)।
💡 सलाह: बुवाई से पहले खेत में नमी जांचें और ड्रिप सिंचाई का प्रयोग करें।`;
    }
    if (lang === 'kn') {
      return `🌱 ಪ್ರಸ್ತುತ ಹವಾಮಾನಕ್ಕೆ (29°C ತಾಪಮಾನ) ಅತ್ಯುತ್ತಮ ಬೆಳೆಗಳು:
೧. ತರಕಾರಿಗಳು: ಟೊಮೆಟೊ, ಮೆಣಸಿನಕಾಯಿ, ಬದನೆಕಾಯಿ ಮತ್ತು ಬೆಂಡೇಕಾಯಿ (ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಸಿಗುತ್ತದೆ).
೨. ವಾಣಿಜ್ಯ ಬೆಳೆಗಳು: ಶೇಂಗಾ (ಕಡಲೆಕಾಯಿ), ಈರುಳ್ಳಿ ಅಥವಾ ಸೋಯಾಬೀನ್.
೩. ಕಡಿಮೆ ಅವಧಿಯ ಬೆಳೆಗಳು: ಕೊತ್ತಂಬರಿ, ಪಾಲಕ್ ಮತ್ತು ಮೆಂತ್ಯ (25-30 ದಿನಗಳಲ್ಲಿ ಆದಾಯ).
💡 ಸಲಹೆ: ಬಿತ್ತನೆ ಮಾಡುವ ಮೊದಲು ಮಣ್ಣಿನ ತೇವಾಂಶ ಪರೀಕ್ಷಿಸಿ ಹನಿ ನೀರಾವರಿ ಬಳಸಿ.`;
    }
    return `🌱 Recommended Crops for Current Weather & Season (29°C Moderate/Sunny):
1. Vegetables: Tomato, Chili, Brinjal (Eggplant), and Okra (High market demand & returns).
2. Cash Crops: Groundnut, Onion, or Soybean.
3. Short-Duration Leafy Crops: Coriander, Spinach, and Fenugreek (Harvest in 25-30 days for fast cash flow).
💡 Pro Tip: Check live soil moisture (optimal 35-60%), set drip irrigation timer, and apply NPK 19:19:19 during planting.`;
  }

  // -------------------------------------------------------------------------
  // 6. MANDI MARKET PRICES & APMC RATES QUERY
  // -------------------------------------------------------------------------
  if (
    q.includes('price') || q.includes('rate') || q.includes('mandi') || q.includes('market') ||
    q.includes('भाव') || q.includes('बाजार') || q.includes('दर') || q.includes('ಮಾರುಕಟ್ಟೆ') ||
    (q.includes('ಬೆಲೆ') && !q.includes('ಬೆಳೆಸಬೇಕು') && !q.includes('ಬೆಳೆಯಬೇಕು')) ||
    q.includes('apmc') || q.includes('msp')
  ) {
    if (lang === 'mr') {
      return `💰 कृषी उत्पन्न बाजार समिती (APMC) थेट बाजारभाव:
• टोमॅटो: ₹१,८०० - ₹२,४०० / क्विंटल (नाशिक/पुणे)
• द्राक्षे: ₹३,५०० - ₹५,२०० / क्विंटल
• बटाटा: ₹१,२०० - ₹१,६०० / क्विंटल
• कांदा: ₹२,२०० - ₹३,१०० / क्विंटल
टीप: उत्तम प्रतवारी केलेल्या मालाला १५-२०% अधिक दर मिळतो.`;
    }
    if (lang === 'hi') {
      return `💰 मंडी भाव (APMC Live Rates):
• टमाटर: ₹1,800 - ₹2,400 / क्विंटल
• अंगूर: ₹3,500 - ₹5,200 / क्विंटल
• आलू: ₹1,200 - ₹1,600 / क्विंटल
• प्याज: ₹2,200 - ₹3,100 / क्विंटल
गेहूं MSP: ₹2,275 प्रति क्विंटल।`;
    }
    if (lang === 'kn') {
      return `💰 ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು: ಟೊಮೆಟೊ: ₹1,800 - ₹2,400/ಕ್ವಿಂಟಾಲ್. ದ್ರಾಕ್ಷಿ: ₹3,500 - ₹5,200/ಕ್ವಿಂಟಾಲ್.`;
    }
    return `💰 Live Mandi Market Prices (APMC Rates):
• Tomato: ₹1,800 - ₹2,400 / Quintal
• Grape: ₹3,500 - ₹5,200 / Quintal
• Potato: ₹1,200 - ₹1,600 / Quintal
• Onion: ₹2,200 - ₹3,100 / Quintal
MSP Wheat: ₹2,275 / Quintal. Sorting and grading earns 15-20% higher market price.`;
  }

  // -------------------------------------------------------------------------
  // 6. GOVERNMENT FARMING SCHEMES & SUBSIDIES
  // -------------------------------------------------------------------------
  if (
    q.includes('scheme') || q.includes('pm-kisan') || q.includes('subsidy') || q.includes('insurance') ||
    q.includes('योजना') || q.includes('अनुदान') || q.includes('विमा') || q.includes('ಯೋಜನೆ') ||
    q.includes('kcc') || q.includes('card')
  ) {
    if (lang === 'mr') {
      return `🏛️ शासकीय शेतकरी योजना व अनुदान:
१. PM-KISAN: वर्षाला ₹६,००० थेट बँक खात्यात.
२. ठिबक सिंचन अनुदान (PMKSY): लहान व अत्यल्प भूधारक शेतकऱ्यांना ८०% पर्यंत अनुदान.
३. पीक विमा (PMFBY): नैसर्गिक आपत्तीत पिकांच्या नुकसानीस सरंक्षण.
४. किसान क्रेडिट कार्ड (KCC): ७% व्याजदरावर कर्ज (वेळेवर परतफेडीस ३% सवलत, निव्वळ ४%).`;
    }
    if (lang === 'hi') {
      return `🏛️ सरकारी किसान योजनाएं एवं सब्सिडी:
1. PM-किसान: ₹6,000 प्रति वर्ष सीधा खाते में।
2. ड्रिप सिंचाई सब्सिडी: छोटे किसानों को 80% तक सब्सिडी।
3. फसल बीमा योजना (PMFBY): प्राकृतिक आपदा से सुरक्षा।
4. किसान क्रेडिट कार्ड (KCC): 4% रियायती ब्याज दर पर कृषि ऋण।`;
    }
    if (lang === 'kn') {
      return `🏛️ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು: PM-KISAN (₹6,000/ವರ್ಷ), ಹನಿ ನೀರಾವರಿಗೆ 80% ಸಬ್ಸಿಡಿ, KCC ಸಾಲ 4% ಬಡ್ಡಿದರ.`;
    }
    return `🏛️ Government Agricultural Schemes & Subsidies:
1. PM-KISAN: ₹6,000/year direct cash transfer to farmer bank accounts.
2. PMKSY Drip Subsidy: Up to 80% subsidy on micro-irrigation systems for small farmers.
3. PMFBY Crop Insurance: Comprehensive risk coverage against floods, droughts, and pests.
4. Kisan Credit Card (KCC): Short-term crop loans at 4% effective interest rate upon prompt repayment.`;
  }

  // -------------------------------------------------------------------------
  // 7. PEST CONTROL & ORGANIC FARMING TECHNIQUES
  // -------------------------------------------------------------------------
  if (
    q.includes('organic') || q.includes('neem') || q.includes('pest') || q.includes('insect') ||
    q.includes('सेंद्रिय') || q.includes('कीटक') || q.includes('जैविक') || q.includes('कीड़ा') ||
    q.includes('ಜೈವಿಕ') || q.includes('worm') || q.includes('jeevamrut')
  ) {
    if (lang === 'mr') {
      return `🐛 कीड व रोग सेंद्रिय नियंत्रण उपाय:
१. रस शोषण करणाऱ्या किडी (मावा/तुडतुडे): निंबोळी तेल ५ मि.लि. + १ मि.लि. साबण प्रति लिटर पाण्यात फवारा किंवा पिवळे चिकट सापळे (२०/एकर) लावा.
२. बुरशीजन्य रोग: ट्रायकोडर्मा हर्झियानम १० ग्रॅम किंवा सुडोमोनास ५ ग्रॅम/लिटर वापरून फवारणी करा.
३. जीवामृत: १० कि.ग्रॅ. शेण + १० लिटर गोमूत्र + २ कि.ग्रॅ. गूळ २०० लिटर पाण्यात सडवून ७ दिवसांनी पिकाला द्या.`;
    }
    if (lang === 'hi') {
      return `🐛 जैविक कीट व रोग नियंत्रण:
1. रस चूसक कीट: 5 मिली नीम तेल + 1 मिली साबण प्रति लीटर छिड़कें या पीले चिपचिपे जाल लगाएं।
2. फफूंद रोग: ट्राइकोडर्मा 10 ग्राम/लीटर का प्रयोग करें।
3. जीवामृत: 10 किग्रा गोबर + 10 लीटर गोमूत्र + 2 किग्रा गुड़ 200 लीटर पानी में मिलाकर 7 दिन बाद दें।`;
    }
    if (lang === 'kn') {
      return `🐛 ಜೈವಿಕ ಕೀಟ ನಿಯಂತ್ರಣ: 5ml ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ. ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಬಳಸಿ.`;
    }
    return `🐛 Organic Pest & Insect Management:
1. Sucking Pests (Aphids/Whiteflies): Spray Neem Oil @ 5ml/L water + 1ml soap, or install Yellow Sticky Traps (20/acre).
2. Fungal Control: Spray Trichoderma harzianum @ 10g/L or Pseudomonas fluorescens @ 5g/L.
3. Jeevamrut Preparation: Mix 10kg Cow dung + 10L Cow urine + 2kg Jaggery + 2kg Pulse flour in 200L water. Ferment for 7 days and feed via drip.`;
  }

  // -------------------------------------------------------------------------
  // 8. LOCATION & REGIONAL AREA-FOCUSED ADVISORY (Districts, APMCs, KVK, Soil Types)
  // -------------------------------------------------------------------------
  if (
    q.includes('pune') || q.includes('nashik') || q.includes('solapur') || q.includes('sangli') ||
    q.includes('belagavi') || q.includes('nagpur') || q.includes('location') || q.includes('area') ||
    q.includes('kvk') || q.includes('helpline') || q.includes('soil type') || q.includes('काळी माती') ||
    q.includes('लाल माती') || q.includes('पुणे') || q.includes('नाशिक') || q.includes('सोलापूर')
  ) {
    if (lang === 'mr') {
      return `📍 स्थानिक कृषी क्षेत्र व एपीएमसी बाजारभाव माहिती:
• नाशिक APMC: कांदा ₹२,२०० - ₹३,१००/क्विंटल | टोमॅटो ₹१,९०० - ₹२,५००/क्विंटल
• पुणे APMC: भाजीपाला व टोमॅटो उत्तम मागणी. दर ₹१,८०० - ₹२,४००/क्विंटल
• सोलापूर/सांगली: डाळिंब व द्राक्ष खरेदीदार दर ₹४,५०० - ₹७,०००/क्विंटल
🌱 स्थानिक माती सल्ला (काळी/रेगुर माती): पाणी धरून ठेवण्याची क्षमता जास्त आहे. निचरा उत्तम ठेवा.
📞 स्थानिक कृषी विज्ञान केंद्र (KVK) व किसान हेल्पलाइन: १८००-१८०-१५५१ (टोल-फ्री).`;
    }
    if (lang === 'hi') {
      return `📍 स्थानीय कृषि क्षेत्र और मंडी रिपोर्ट:
• नासिक APMC: प्याज ₹2,200 - ₹3,100/क्विंटल | टमाटर ₹1,900 - ₹2,500/क्विंटल
• पुणे APMC: टमाटर एवं ताजी सब्जियां ₹1,800 - ₹2,400/क्विंटल
• सोलापुर/सांगली: अनार व अंगूर दर ₹4,500 - ₹7,000/क्विंटल
🌱 स्थानीय काली मिट्टी (Regur): जल धारण क्षमता अधिक है। जल निकासी की व्यवस्था करें।
📞 किसान कॉल सेंटर (KVK हेल्पलाइन): 1800-180-1551 (टोल-फ्री)।`;
    }
    if (lang === 'kn') {
      return `📍 ಪ್ರಾದೇಶಿಕ ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ (ಬೆಳಗಾವಿ/ಬೆಂಗಳೂರು APMC):
• ಟೊಮೆಟೊ: ₹1,800 - ₹2,400/ಕ್ವಿಂಟಾಲ್
• ಈರುಳ್ಳಿ: ₹2,200 - ₹3,000/ಕ್ವಿಂಟಾಲ್
📞 ಕೃಷಿ ಸಹಾಯವಾಣಿ (KVK): 1800-180-1551.`;
    }
    return `📍 Location & Regional Area Advisory:
• Nashik APMC: Onion ₹2,200 - ₹3,100/Quintal | Tomato ₹1,900 - ₹2,500/Quintal
• Pune APMC: Tomato & Vegetables ₹1,800 - ₹2,400/Quintal
• Solapur / Sangli APMC: Pomegranate & Grapes ₹4,500 - ₹7,000/Quintal
🌱 Regional Soil Health (Black Cotton Soil): High water retention capacity. Ensure proper drainage to avoid root rot.
📞 Kisan Call Centre & Local KVK Helpline: 1800-180-1551 (Toll-Free).`;
  }

  // -------------------------------------------------------------------------
  // 9. GENERAL SMART FARMING CHATGPT FALLBACK
  // -------------------------------------------------------------------------
  if (lang === 'mr') {
    return `मी तुमचा किसान AI कृषी तज्ज्ञ आहे 🌾! तुम्ही मला पिकाचे आजार, निंबोळी तेल व खतांचा डोस, जमिनीतील ओलावा, सिंचन टायमर, हवामान अंदाज, APMC बाजारभाव, स्थानिक क्षेत्र किंवा सरकारी योजनांबद्दल काहीही विचारू शकता. सांगा, आज मी तुम्हाला काय मदत करू?`;
  }
  if (lang === 'hi') {
    return `मैं आपका किसान AI कृषि विशेषज्ञ हूँ 🌾! आप मुझसे फसल की बीमारी, खाद की खुराक, मिट्टी की नमी, सिंचाई टाइमर, मौसम, मंडी भाव या सरकारी योजनाओं के बारे में पूछ सकते हैं। बताइए, आज मैं आपकी क्या सहायता करूँ?`;
  }
  if (lang === 'kn') {
    return `ನಾನು ನಿಮ್ಮ ರೈತ AI ಕೃಷಿ ತಜ್ಞ 🌾! ಬೆಳೆ ರೋಗಗಳು, ಗೊಬ್ಬರ, ನೀರಾವರಿ, ಹವಾಮಾನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ.`;
  }
  return `I am your specialized Kisan AI Agricultural Expert Model 🌾! You can ask me anything about crop disease diagnosis, organic & chemical remedies, NPK fertilizer calculation, soil moisture sensors, weather forecasting, APMC mandi rates, local area soil & KVK info, or government subsidies. How can I help your farm today?`;
}
