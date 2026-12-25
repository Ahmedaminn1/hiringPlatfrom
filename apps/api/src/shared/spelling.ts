/**
 * For translate(lower(text), from, to), so a word is found however it was typed: أ إ آ read as ا, ى as ي, ة as ه.
 * translate() drops the characters of "from" that have no partner in "to": the diacritics and the stretching stroke.
 */
export const SPELLING = { from: 'أإآىة\u0640\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652', to: 'ااايه' };
