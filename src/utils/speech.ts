import type { Language } from '../data/types';

let currentSpeechUtterance: SpeechSynthesisUtterance | null = null;

const LANG_BCP47: Record<Language, string> = {
  mr: 'mr-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  en: 'en-IN',
};

export function speakText(text: string, lang: Language, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Web Speech API is not supported in this browser.');
    if (onEnd) onEnd();
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LANG_BCP47[lang] || 'en-IN';
  utterance.rate = 0.9; // Slightly slower pace for Indian farmers
  utterance.pitch = 1.0;

  // Try to find native voice for language if available
  const voices = window.speechSynthesis.getVoices();
  const targetVoice = voices.find(v => v.lang === utterance.lang || v.lang.startsWith(utterance.lang.slice(0, 2)));
  if (targetVoice) {
    utterance.voice = targetVoice;
  }

  utterance.onend = () => {
    currentSpeechUtterance = null;
    if (onEnd) onEnd();
  };

  utterance.onerror = (e) => {
    console.warn('Speech synthesis error:', e);
    currentSpeechUtterance = null;
    if (onEnd) onEnd();
  };

  currentSpeechUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    currentSpeechUtterance = null;
  }
}

export function isSpeaking(): boolean {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return window.speechSynthesis.speaking;
  }
  return false;
}
