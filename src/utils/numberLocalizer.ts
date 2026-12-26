import type { Language } from '../data/types';

const devanagariDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
const kannadaDigits = ['೦', '೧', '೨', '೩', '೪', '೫', '೬', '೭', '೮', '೯'];

/**
 * Formats any number or string containing digits into regional language numerals
 * (Devanagari for Marathi/Hindi, Kannada numerals for Kannada, standard ASCII for English).
 */
export function formatNum(val: string | number | undefined | null, lang: Language): string {
  if (val === undefined || val === null) return '';
  const str = String(val);
  if (lang === 'mr' || lang === 'hi') {
    return str.replace(/[0-9]/g, digit => devanagariDigits[parseInt(digit, 10)]);
  } else if (lang === 'kn') {
    return str.replace(/[0-9]/g, digit => kannadaDigits[parseInt(digit, 10)]);
  }
  return str;
}
