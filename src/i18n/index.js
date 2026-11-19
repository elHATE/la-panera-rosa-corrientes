import en from './en.json';
import pt from './pt.json';

export const locales = ['es', 'en', 'pt'];
export const languageTags = { es: 'es-AR', en: 'en', pt: 'pt-BR' };
export function t(lang, key, values = {}) {
  const dictionary = lang === 'en' ? en : lang === 'pt' ? pt : {};
  return (dictionary[key] || key).replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match));
}
export function formatPrice(value, lang = 'es') {
  return new Intl.NumberFormat(languageTags[lang], { style: 'currency', currency: 'ARS', currencyDisplay: 'code', maximumFractionDigits: 0 }).format(value);
}
