import WORDS from '../data/glyph-words.json';

// The IndoPak font draws some words with one private-use glyph. Spell them out for search and for other apps,
// and drop the font's own recitation signs and the joiners added by tajweed colours.
export const spell = (t: string) => t.replace(/[\uE000-\uF8FF\u200D]/g, (c) => (WORDS as Record<string, string>)[c] ?? '');
