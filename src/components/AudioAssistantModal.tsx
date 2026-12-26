import { useState } from 'react';
import type { Language, SensorData, DiseaseRiskData, IrrigationData } from '../data/types';
import { TRANSLATIONS } from '../data/translations';
import { speakText, stopSpeech } from '../utils/speech';

interface Props {
  language: Language;
  sensors: SensorData;
  risk: DiseaseRiskData;
  irrigation: IrrigationData;
  hardwareFault?: boolean;
}

export default function AudioAssistantModal({ language, sensors, risk, irrigation, hardwareFault }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSpeakingState, setIsSpeakingState] = useState(false);
  const [activeSpeechText, setActiveSpeechText] = useState<string>('');

  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;

  function speak(text: string) {
    setActiveSpeechText(text);
    setIsSpeakingState(true);
    speakText(text, language, () => {
      setIsSpeakingState(false);
      setActiveSpeechText('');
    });
  }

  function handleStop() {
    stopSpeech();
    setIsSpeakingState(false);
    setActiveSpeechText('');
  }

  function handleAskMoisture() {
    let msg = "";
    if (language === 'mr') {
      msg = sensors.soilMoisture < 30 
        ? `जमिनीतील ओलावा ${sensors.soilMoisture} टक्के आहे. जमीन कोरडी आहे. कृपया १ तासासाठी पाणी मोटर चालू करा.`
        : `जमिनीतील ओलावा ${sensors.soilMoisture} टक्के आहे. पिकाला पुरेसे पाणी आहे. आता मोटर चालू करण्याची गरज नाही.`;
    } else if (language === 'hi') {
      msg = sensors.soilMoisture < 30
        ? `मिट्टी की नमी ${sensors.soilMoisture} प्रतिशत है। मिट्टी सूखी है। कृपया सिंचाई पंप चालू करें।`
        : `मिट्टी की नमी ${sensors.soilMoisture} प्रतिशत है। फसल के लिए पर्याप्त पानी है।`;
    } else if (language === 'kn') {
      msg = sensors.soilMoisture < 30
        ? `ಮಣ್ಣಿನ ತೇವಾಂಶ ಶೇಕಡಾ ${sensors.soilMoisture} ಇದೆ. ಮಣ್ಣು ಒಣಗಿದೆ. ದಯವಿಟ್ಟು ಮೋಟಾರ್ ಆನ್ ಮಾಡಿ.`
        : `ಮಣ್ಣಿನ ತೇವಾಂಶ ಶೇಕಡಾ ${sensors.soilMoisture} ಇದೆ. ಈಗ ನೀರಿನ ಅಗತ್ಯವಿಲ್ಲ.`;
    } else {
      msg = sensors.soilMoisture < 30
        ? `Soil moisture is ${sensors.soilMoisture} percent. Soil is dry. Please turn on irrigation pump for 45 minutes.`
        : `Soil moisture is optimal at ${sensors.soilMoisture} percent. No irrigation required today.`;
    }
    speak(msg);
  }

  function handleAskDisease() {
    let msg = "";
    if (language === 'mr') {
      msg = risk.tier === 'HIGH'
        ? `इशारा: टोमॅटो पिकावर अल्टरनेरिया तांबेरा रोगाचा धोका जास्त आहे. सकाळी मॅनकोझेब फवारणी करा.`
        : `पिकाची स्थिती सुरक्षित आहे. पानांवर कोणताही गंभीर रोग नाही.`;
    } else if (language === 'hi') {
      msg = risk.tier === 'HIGH'
        ? `चेतावनी: फसल पर अगेती झुलसा बीमारी का खतरा अधिक है। मैनकोजेब का छिड़काव करें।`
        : `आपकी फसल सुरक्षित है। कोई गंभीर बीमारी नहीं है।`;
    } else if (language === 'kn') {
      msg = risk.tier === 'HIGH'
        ? `ಎಚ್ಚರಿಕೆ: ಬೆಳೆಗಳಿಗೆ ಅರ್ಲಿ ಬ್ಲೈಟ್ ರೋಗದ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ. ಮ್ಯಾಂಕೋಜೆಬ್ ಸಿಂಪಡಿಸಿ.`
        : `ಬೆಳೆಯ ಸ್ಥಿತಿ ಸುರಕ್ಷಿತವಾಗಿದೆ. ರೋಗದ ಲಕ್ಷಣಗಳಿಲ್ಲ.`;
    } else {
      msg = risk.tier === 'HIGH'
        ? `Warning: High risk of Tomato Early Blight disease detected. Spray Mancozeb fungicide in the morning.`
        : `Crop status is normal and healthy. No severe disease outbreaks detected.`;
    }
    speak(msg);
  }

  function handleAskHardware() {
    let msg = "";
    if (hardwareFault) {
      if (language === 'mr') msg = `सावधान: ऑप्टिकल रेन सेंसर केबल बंद आहे. कृपया सेंसर केबल तपासा.`;
      else if (language === 'hi') msg = `सावधान: बारिश का सेंसर केबल डिस्कनेक्ट है। सेंसर जांचें।`;
      else if (language === 'kn') msg = `ಎಚ್ಚರಿಕೆ: ಮಳೆ ಸಂವೇದಕ ವೈರ್ ಕಡಿತಗೊಂಡಿದೆ. ಪರಿಶೀಲಿಸಿ.`;
      else msg = `Alert: Optical rain sensor wire is disconnected. Please check hardware cabling.`;
    } else {
      if (language === 'mr') msg = `सर्व सेंसर, रॅस्पबेरी पाय आणि ईएसपी३२ बोर्ड सुरळीत सुरू आहेत.`;
      else if (language === 'hi') msg = `सभी सेंसर और हार्डवेयर बोर्ड सही काम कर रहे हैं।`;
      else if (language === 'kn') msg = `ಎಲ್ಲಾ ಸಂವೇದಕಗಳು ಸಕ್ರಿಯವಾಗಿವೆ.`;
      else msg = `All field sensors, Raspberry Pi, and ESP32 nodes are online and operating normally.`;
    }
    speak(msg);
  }

  return (
    <>
      {/* Floating Kisan AI Voice Button */}
      <div className="fixed bottom-5 right-5 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 px-4 py-3 rounded-full shadow-2xl transition-all transform hover:scale-105 active:scale-95"
          style={{
            background: isSpeakingState 
              ? 'linear-gradient(135deg, #e53e3e 0%, #dd6b20 100%)'
              : 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
            color: '#fff',
            border: '2px solid rgba(255,255,255,0.4)',
            boxShadow: '0 10px 30px rgba(22,163,74,0.4)',
          }}
        >
          <span className="text-xl animate-bounce">🔊</span>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold leading-tight">{t.kisanVoiceTitle}</div>
            <div className="text-[10px] opacity-90 leading-tight">{isSpeakingState ? t.listening : t.listenAudio}</div>
          </div>
        </button>
      </div>

      {/* Floating Audio Assistant Panel */}
      {isOpen && (
        <div
          className="fixed bottom-20 right-5 z-50 w-80 sm:w-96 rounded-3xl p-5 shadow-2xl backdrop-blur-xl transition-all"
          style={{
            background: 'rgba(255, 255, 255, 0.96)',
            border: '2px solid rgba(22, 163, 74, 0.3)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            color: '#1a2a1e',
          }}
        >
          <div className="flex items-center justify-between pb-3 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🎙️</span>
              <div>
                <h4 className="text-base font-bold text-emerald-900">{t.kisanVoiceTitle}</h4>
                <p className="text-xs text-emerald-700">{t.kisanVoiceSub}</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-xs font-bold"
            >
              ✕
            </button>
          </div>

          {/* Active Speaking Status */}
          {isSpeakingState && (
            <div className="mt-3 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between animate-pulse">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <span className="text-base">📢</span>
                <span className="line-clamp-2">{activeSpeechText}</span>
              </div>
              <button
                onClick={handleStop}
                className="px-2.5 py-1 rounded-xl bg-red-600 text-white text-xs font-bold flex-shrink-0"
              >
                {t.stopAudio}
              </button>
            </div>
          )}

          {/* Prompt Buttons */}
          <div className="mt-4 space-y-2">
            <button
              onClick={handleAskMoisture}
              className="w-full text-left p-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center gap-3 transition-colors text-xs font-bold text-amber-900"
            >
              <span className="text-lg">💧</span>
              <span>{t.askMoisturePrompt}</span>
            </button>

            <button
              onClick={handleAskDisease}
              className="w-full text-left p-3 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 flex items-center gap-3 transition-colors text-xs font-bold text-red-900"
            >
              <span className="text-lg">🌾</span>
              <span>{t.askDiseasePrompt}</span>
            </button>

            <button
              onClick={handleAskHardware}
              className="w-full text-left p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 border border-blue-200 flex items-center gap-3 transition-colors text-xs font-bold text-blue-900"
            >
              <span className="text-lg">⚙️</span>
              <span>{t.askHardwarePrompt}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
