// A port of NLTK's PorterStemmer in its default mode (nltk/stem/porter.py).
//
// The crawler stores words stemmed by NLTK, so a query must be stemmed the same way to match.
// NLTK adds its own rules to the published algorithm (marked "NLTK" below), so the usual npm
// stemmers give different results. For example, they turn "news" into "new" and "play" into "plai".

const IRREGULAR_FORMS = new Map(
  Object.entries({
    sky: ['sky', 'skies'],
    die: ['dying'],
    lie: ['lying'],
    tie: ['tying'],
    news: ['news'],
    inning: ['innings', 'inning'],
    outing: ['outings', 'outing'],
    canning: ['cannings', 'canning'],
    howe: ['howe'],
    proceed: ['proceed'],
    exceed: ['exceed'],
    succeed: ['succeed'],
  }).flatMap(([stemmed, words]) => words.map((word) => [word, stemmed] as const)),
);

/** Replace `suffix` with `replacement` if `condition` holds for what is left without the suffix. */
type Rule = [suffix: string, replacement: string, condition?: (rest: string) => boolean];

/** A letter other than a, e, i, o, u, and other than a "y" that follows a consonant. */
function isConsonant(word: string, index: number): boolean {
  const letter = word[index];
  if (letter === undefined || 'aeiou'.includes(letter)) return false;
  if (letter === 'y') return index === 0 || !isConsonant(word, index - 1);
  return true;
}

/** The number of vowel-to-consonant changes, called "m" in the paper. */
function measure(word: string): number {
  let changes = 0;
  for (let i = 1; i < word.length; i++) {
    if (!isConsonant(word, i - 1) && isConsonant(word, i)) changes++;
  }
  return changes;
}

const positiveMeasure = (rest: string) => measure(rest) > 0;
const measureAboveOne = (rest: string) => measure(rest) > 1;

function containsVowel(word: string): boolean {
  return [...word].some((_, i) => !isConsonant(word, i));
}

function endsWithDoubleConsonant(word: string): boolean {
  return word.length >= 2 && word.at(-1) === word.at(-2) && isConsonant(word, word.length - 1);
}

/** Ends consonant-vowel-consonant, where the last one is not w, x or y. */
function endsWithShortSyllable(word: string): boolean {
  const last = word.length - 1;
  // NLTK: a two-letter vowel-consonant word counts too.
  if (word.length === 2) return !isConsonant(word, 0) && isConsonant(word, 1);
  return (
    word.length >= 3 &&
    isConsonant(word, last - 2) &&
    !isConsonant(word, last - 1) &&
    isConsonant(word, last) &&
    !'wxy'.includes(word[last]!)
  );
}

/** Applies the first rule whose suffix matches. If its condition fails, no later rule is tried. */
function applyFirstMatch(word: string, rules: Rule[]): string {
  for (const [suffix, replacement, condition] of rules) {
    if (!word.endsWith(suffix)) continue;
    const rest = word.slice(0, word.length - suffix.length);
    return !condition || condition(rest) ? rest + replacement : word;
  }
  return word;
}

function removePlural(word: string): string {
  // NLTK: "dies" becomes "die", but "flies" becomes "fli".
  if (word.endsWith('ies') && word.length === 4) return word.slice(0, -1);
  return applyFirstMatch(word, [
    ['sses', 'ss'],
    ['ies', 'i'],
    ['ss', 'ss'],
    ['s', ''],
  ]);
}

function removePastAndGerund(word: string): string {
  // NLTK: "died" becomes "die", but "spied" becomes "spi".
  if (word.endsWith('ied')) return word.length === 4 ? word.slice(0, -1) : word.slice(0, -2);
  if (word.endsWith('eed')) return positiveMeasure(word.slice(0, -3)) ? word.slice(0, -1) : word;

  const suffix = ['ed', 'ing'].find(
    (ending) => word.endsWith(ending) && containsVowel(word.slice(0, -ending.length)),
  );
  if (!suffix) return word;

  const rest = word.slice(0, -suffix.length);
  if (/(at|bl|iz)$/.test(rest)) return `${rest}e`;
  if (endsWithDoubleConsonant(rest)) return /[lsz]$/.test(rest) ? rest : rest.slice(0, -1);
  return measure(rest) === 1 && endsWithShortSyllable(rest) ? `${rest}e` : rest;
}

function replaceFinalY(word: string): string {
  // NLTK: "happy" becomes "happi", but "enjoy" and "by" stay as they are.
  return applyFirstMatch(word, [
    ['y', 'i', (rest) => rest.length > 1 && isConsonant(rest, rest.length - 1)],
  ]);
}

function shortenDoubleSuffix(word: string): string {
  // NLTK: "alli" is shortened first, and the result goes through this step again.
  if (word.endsWith('alli') && positiveMeasure(word.slice(0, -4))) {
    return shortenDoubleSuffix(word.slice(0, -2));
  }
  return applyFirstMatch(word, [
    ['ational', 'ate', positiveMeasure],
    ['tional', 'tion', positiveMeasure],
    ['enci', 'ence', positiveMeasure],
    ['anci', 'ance', positiveMeasure],
    ['izer', 'ize', positiveMeasure],
    ['bli', 'ble', positiveMeasure],
    ['alli', 'al', positiveMeasure],
    ['entli', 'ent', positiveMeasure],
    ['eli', 'e', positiveMeasure],
    ['ousli', 'ous', positiveMeasure],
    ['ization', 'ize', positiveMeasure],
    ['ation', 'ate', positiveMeasure],
    ['ator', 'ate', positiveMeasure],
    ['alism', 'al', positiveMeasure],
    ['iveness', 'ive', positiveMeasure],
    ['fulness', 'ful', positiveMeasure],
    ['ousness', 'ous', positiveMeasure],
    ['aliti', 'al', positiveMeasure],
    ['iviti', 'ive', positiveMeasure],
    ['biliti', 'ble', positiveMeasure],
    // NLTK: the "l" of "logi" counts as part of the stem, so "geologi" works like "archaeologi".
    ['fulli', 'ful', positiveMeasure],
    ['logi', 'log', (rest) => positiveMeasure(`${rest}l`)],
  ]);
}

function shortenSuffix(word: string): string {
  return applyFirstMatch(word, [
    ['icate', 'ic', positiveMeasure],
    ['ative', '', positiveMeasure],
    ['alize', 'al', positiveMeasure],
    ['iciti', 'ic', positiveMeasure],
    ['ical', 'ic', positiveMeasure],
    ['ful', '', positiveMeasure],
    ['ness', '', positiveMeasure],
  ]);
}

function removeSuffix(word: string): string {
  return applyFirstMatch(word, [
    ['al', '', measureAboveOne],
    ['ance', '', measureAboveOne],
    ['ence', '', measureAboveOne],
    ['er', '', measureAboveOne],
    ['ic', '', measureAboveOne],
    ['able', '', measureAboveOne],
    ['ible', '', measureAboveOne],
    ['ant', '', measureAboveOne],
    ['ement', '', measureAboveOne],
    ['ment', '', measureAboveOne],
    ['ent', '', measureAboveOne],
    ['ion', '', (rest) => measureAboveOne(rest) && /[st]$/.test(rest)],
    ['ou', '', measureAboveOne],
    ['ism', '', measureAboveOne],
    ['ate', '', measureAboveOne],
    ['iti', '', measureAboveOne],
    ['ous', '', measureAboveOne],
    ['ive', '', measureAboveOne],
    ['ize', '', measureAboveOne],
  ]);
}

function removeFinalE(word: string): string {
  if (!word.endsWith('e')) return word;
  const rest = word.slice(0, -1);
  const m = measure(rest);
  return m > 1 || (m === 1 && !endsWithShortSyllable(rest)) ? rest : word;
}

function shortenFinalLl(word: string): string {
  return word.endsWith('ll') && measureAboveOne(word.slice(0, -1)) ? word.slice(0, -1) : word;
}

const STEPS = [
  removePlural,
  removePastAndGerund,
  replaceFinalY,
  shortenDoubleSuffix,
  shortenSuffix,
  removeSuffix,
  removeFinalE,
  shortenFinalLl,
];

/** Stems a lowercase word the way the crawler does, for example "running" to "run". */
export function stem(word: string): string {
  const irregular = IRREGULAR_FORMS.get(word);
  if (irregular) return irregular;
  if ([...word].length <= 2) return word;
  return STEPS.reduce((current, step) => step(current), word);
}
