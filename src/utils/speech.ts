import type { Language } from '../data/types';

let cachedVoices: SpeechSynthesisVoice[] = [];

/**
 * Pre-fetch & cache available browser voices
 */
function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  if (cachedVoices.length === 0) {
    cachedVoices = window.speechSynthesis.getVoices();
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
}

const BCP47_TAGS: Record<Language, string[]> = {
  mr: ['mr-IN', 'mr_IN', 'hi-IN', 'hi_IN'],
  hi: ['hi-IN', 'hi_IN', 'mr-IN'],
  kn: ['kn-IN', 'kn_IN', 'en-IN', 'hi-IN'],
  en: ['en-IN', 'en_IN', 'hi-IN'],
};

/**
 * Finds the best matching Indian Accent Voice for the requested language.
 * Prioritizes Indian voices (hi-IN, mr-IN, kn-IN, en-IN, Google India, Microsoft Natural Indian voices).
 */
export function findIndianVoice(lang: Language): SpeechSynthesisVoice | null {
  const voices = getAvailableVoices();
  if (voices.length === 0) return null;

  const targetTags = BCP47_TAGS[lang] || ['en-IN'];

  // 1. First priority: Exact match for Indian BCP47 tag (e.g. hi-IN, mr-IN, kn-IN, en-IN)
  for (const tag of targetTags) {
    const exactMatch = voices.find(v => v.lang.replace('_', '-').toLowerCase() === tag.toLowerCase());
    if (exactMatch) return exactMatch;
  }

  // 2. Second priority: Voice containing "India", "Indian", "Google", "Microsoft" with Indian locale
  for (const tag of targetTags) {
    const indianVoice = voices.find(v => 
      (v.lang.toLowerCase().includes('in') || v.name.toLowerCase().includes('india') || v.name.toLowerCase().includes('indian')) &&
      (v.lang.toLowerCase().includes(tag.slice(0, 2)) || v.name.toLowerCase().includes(tag.slice(0, 2)))
    );
    if (indianVoice) return indianVoice;
  }

  // 3. Third priority: Any voice containing "India" or "Indian" (e.g. en-IN / Natural Indian accent)
  const anyIndian = voices.find(v => 
    v.name.toLowerCase().includes('india') || 
    v.name.toLowerCase().includes('indian') || 
    v.lang.toLowerCase().includes('en-in') ||
    v.lang.toLowerCase().includes('hi-in')
  );
  if (anyIndian) return anyIndian;

  // 4. Fallback to any voice starting with target language prefix
  const langPrefix = targetTags[0].slice(0, 2);
  const prefixMatch = voices.find(v => v.lang.toLowerCase().startsWith(langPrefix));
  if (prefixMatch) return prefixMatch;

  return voices[0] || null;
}

/**
 * Clean markdown symbols, asterisks, hashes, brackets and emojis before TTS
 * so speech synthesis doesn't read out "star star", "hash", or emoji unicode names.
 */
export function cleanTextForSpeech(rawText: string): string {
  if (!rawText) return '';

  let text = rawText;

  // 1. Strip markdown asterisks (**bold**, *italic*, ***bold-italic***)
  text = text.replace(/\*{1,3}/g, '');

  // 2. Strip markdown underscores (__bold__, _italic_)
  text = text.replace(/_{1,3}/g, '');

  // 3. Strip markdown header hashes (# ## ###)
  text = text.replace(/^#+\s*/gm, '');

  // 4. Strip markdown backticks (`code`, ```code```)
  text = text.replace(/`{1,3}/g, '');

  // 5. Strip markdown bullet symbols (•, *, -, +) at line starts
  text = text.replace(/^[•\*\-\+]\s*/gm, '');

  // 6. Strip markdown link targets [label](url) -> label
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // 7. Strip standalone brackets [text] -> text
  text = text.replace(/\[([^\]]+)\]/g, '$1');

  // 8. Strip common emojis so TTS doesn't read unicode descriptions
  text = text.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]/gu, '');

  // 9. Clean multiple newlines and spaces
  text = text.replace(/\n+/g, '. ').replace(/\s+/g, ' ').trim();

  return text;
}

export function speakText(text: string, lang: Language, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }

  // Cancel any currently playing speech
  window.speechSynthesis.cancel();

  // Strip markdown asterisks (**), hashes (#), brackets, and emojis before passing to TTS
  const cleanedText = cleanTextForSpeech(text);
  if (!cleanedText) {
    if (onEnd) onEnd();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanedText);
  
  const bcpTag = BCP47_TAGS[lang]?.[0] || 'en-IN';
  utterance.lang = bcpTag;

  // Natural warm Indian farmer voice pitch & rate (NOT high-pitched or American!)
  utterance.rate = 0.88; // Slower, steady pace so farmers understand every word clearly
  utterance.pitch = 0.95; // Warm, natural human pitch (lowered from high robotic pitch)

  const selectedVoice = findIndianVoice(lang);
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  utterance.onerror = (e) => {
    console.warn('Speech synthesis error:', e);
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeaking(): boolean {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return window.speechSynthesis.speaking;
  }
  return false;
}
