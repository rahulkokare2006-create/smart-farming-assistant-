import { useState, useRef, useEffect } from 'react';
import type { Language, SensorData, DiseaseRiskData, IrrigationData } from '../data/types';
import { TRANSLATIONS } from '../data/translations';
import { speakText, stopSpeech } from '../utils/speech';
import { processFarmingAiQuery } from '../utils/farmingAiEngine';
import { usePi } from '../context/PiContext';


interface Props {
  language: Language;
  sensors: SensorData;
  risk: DiseaseRiskData;
  irrigation: IrrigationData;
  hardwareFault?: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

export default function KisanAiChatbot({ language, sensors, risk, irrigation, hardwareFault }: Props) {
  const { connectionStatus, piBaseUrl, piHost, lastError, lastApiCall, lastChecked } = usePi();

  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const t = TRANSLATIONS[language] || TRANSLATIONS.mr;

  // Initialize initial welcome message when language changes
  useEffect(() => {
    let welcome = "";
    if (language === 'mr') welcome = "नमस्कार! मी तुमचा किसान AI सहाय्यक आहे. मला शेतीबद्दल काहीही विचारा (उदा. रास्पबेरी पाय कशासाठी कनेक्ट होत नाहीये, मातीचे ओलावा, खत किंवा रोग).";
    else if (language === 'hi') welcome = "नमस्ते! मैं आपका किसान AI सहायक हूँ। मुझसे खेती या रास्पबेरी पाई कनेक्शन के बारे में कुछ भी पूछें।";
    else if (language === 'kn') welcome = "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ರೈತ AI ಸಹಾಯಕ. ಕೃಷಿ ಅಥವಾ ರಾಸ್‌ಬೆರ್ರಿ ಪೈ ಸಂಪರ್ಕದ ಬಗ್ಗೆ ಕೇಳಿ.";
    else welcome = "Hello! I am your Kisan AI Assistant. Ask me anything about your crop, soil, hardware connection, or why Raspberry Pi is offline.";

    setMessages([
      { id: 'msg-1', sender: 'bot', text: welcome, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);
  }, [language]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Voice Speech Recognition (Mic Input)
  function handleMicClick() {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(language === 'mr' ? 'तुमच्या ब्राउझरमध्ये व्हॉईस मायक्रोफोन सपोर्ट नाही. कृपया प्रश्न टाईप करा.' : 'Voice recognition is not supported in this browser. Please type your message.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      if (transcript) {
        handleSendQuery(transcript);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }

  function handleSendQuery(query: string) {
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    // Generate intelligent ChatGPT-grade AI response tailored specifically for agriculture & hardware diagnostics
    setTimeout(() => {
      const piContext = {
        connectionStatus,
        piBaseUrl,
        piHost,
        lastError,
        lastApiCall,
        lastChecked,
      };

      const botResponseText = processFarmingAiQuery(query, language, sensors, risk, irrigation, hardwareFault, piContext);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: botResponseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);

      // Speak response out loud
      setIsSpeaking(true);
      speakText(botResponseText, language, () => setIsSpeaking(false));
    }, 600);
  }

  return (
    <>
      {/* Floating AI Bot Button */}
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 px-5 py-3.5 rounded-full shadow-2xl transition-all transform hover:scale-105 active:scale-95"
          style={{
            background: isSpeaking || isListening
              ? 'linear-gradient(135deg, #ea580c 0%, #dc2626 100%)'
              : 'linear-gradient(135deg, #059669 0%, #047857 100%)',
            color: '#fff',
            border: '2px solid rgba(255,255,255,0.4)',
            boxShadow: '0 12px 35px rgba(5,150,105,0.45)',
          }}
        >
          <span className="text-2xl animate-pulse">{isListening ? '🎙️' : '🤖'}</span>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-black leading-tight">{t.kisanAiBotTitle}</div>
            <div className="text-[10px] opacity-90 leading-tight">
              {isListening ? 'Listening mic...' : isSpeaking ? t.listening : t.kisanAiBotSub}
            </div>
          </div>
        </button>
      </div>

      {/* Floating Chat Modal */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-50 w-[92vw] sm:w-[420px] h-[520px] rounded-3xl shadow-2xl bg-white border border-emerald-200 flex flex-col overflow-hidden backdrop-blur-2xl">
          {/* Top Bar */}
          <div className="p-4 bg-gradient-to-r from-emerald-800 to-green-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🤖</span>
              <div>
                <h4 className="text-base font-black leading-tight">{t.kisanAiBotTitle}</h4>
                <span className="text-[11px] text-emerald-200">{t.kisanAiBotSub}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isSpeaking && (
                <button
                  onClick={() => { stopSpeech(); setIsSpeaking(false); }}
                  className="px-2 py-1 rounded-lg bg-red-600 text-[10px] font-bold text-white"
                >
                  {t.stopAudio}
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Quick Prompt Suggestions */}
          <div className="p-2.5 bg-emerald-50 border-b border-emerald-100 flex items-center gap-2 overflow-x-auto hide-scroll">
            <span className="text-[11px] font-bold text-emerald-800 flex-shrink-0">⚡ Quick:</span>
            <button
              onClick={() => handleSendQuery(t.askMoisturePrompt)}
              className="px-3 py-1 rounded-full bg-white text-emerald-900 border border-emerald-200 text-xs font-semibold whitespace-nowrap hover:bg-emerald-100"
            >
              💧 {t.askMoisturePrompt}
            </button>
            <button
              onClick={() => handleSendQuery(t.askDiseasePrompt)}
              className="px-3 py-1 rounded-full bg-white text-emerald-900 border border-emerald-200 text-xs font-semibold whitespace-nowrap hover:bg-emerald-100"
            >
              🌾 {t.askDiseasePrompt}
            </button>
            <button
              onClick={() => handleSendQuery(t.askHardwarePrompt)}
              className="px-3 py-1 rounded-full bg-white text-emerald-900 border border-emerald-200 text-xs font-semibold whitespace-nowrap hover:bg-emerald-100"
            >
              ⚙️ {t.askHardwarePrompt}
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-xs font-semibold leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-none'
                      : 'bg-white text-gray-900 border border-gray-200 rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[9px] text-gray-400 mt-1 px-1">{msg.time}</span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Input & Mic Action Bar */}
          <div className="p-3 bg-white border-t border-gray-200 flex items-center gap-2">
            <button
              onClick={handleMicClick}
              className={`p-3 rounded-2xl text-base font-bold transition-all ${
                isListening ? 'bg-red-600 text-white animate-ping' : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
              }`}
              title={t.micSpeakBtn}
            >
              🎙️
            </button>

            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendQuery(inputText)}
              placeholder={t.askPlaceholder}
              className="flex-1 px-4 py-2.5 rounded-2xl bg-gray-100 border border-gray-200 text-xs font-medium focus:outline-none focus:border-emerald-500"
            />

            <button
              onClick={() => handleSendQuery(inputText)}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              {t.sendBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
