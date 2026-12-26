// A port of the parts of NLTK's word_tokenize() that decide which words come out of a text
// (nltk/tokenize/destructive.py and punkt.py). It expects lowercase text, as the crawler passes.
import abbreviations from './abbreviations.json' with { type: 'json' };

const ABBREVIATIONS = new Set(abbreviations);

// JavaScript's \b and \w only know ASCII letters, but Python's also know accented ones.
const NOT_AFTER_LETTER = String.raw`(?<![\p{L}\p{N}_])`;
const NOT_BEFORE_LETTER = String.raw`(?![\p{L}\p{N}_])`;

function contraction(first: string, second: string, end = NOT_BEFORE_LETTER): RegExp {
  return new RegExp(`${NOT_AFTER_LETTER}(${first})(${second})${end}`, 'gu');
}

// Applied in this order. Each one puts spaces around something that is a token of its own.
const REPLACEMENTS: [pattern: RegExp, replacement: string][] = [
  // Opening quotes
  [/([«“‘„]|`+)/g, ' $1 '],
  [/([ ([{<])("|'')/g, '$1 `` '],
  [new RegExp(`(')(?!re|ve|ll|m|t|s|d|n)([\\p{L}\\p{N}_])${NOT_BEFORE_LETTER}`, 'gu'), '$1 $2'],
  // Punctuation. Only the last period of a sentence is split off, so "u.s." stays whole.
  [/([^.])(\.)([\])}>"'»”’ ]*)\s*$/g, '$1 $2 $3 '],
  [/([:,])(\D)/g, ' $1 $2'],
  [/([:,])$/g, ' $1 '],
  [/(\.{2,})/g, ' $1 '],
  [/([;@#$%&?!*])/g, ' $1 '],
  [/([^'])' /g, "$1 ' "],
  [/([\][(){}<>])/g, ' $1 '],
  [/--/g, ' -- '],
  // Closing quotes and endings such as 's and n't
  [/^|$/g, ' '],
  [/([»”’])/g, ' $1 '],
  [/''|"/g, " '' "],
  [/\s+/g, ' '],
  [/([^' ])('s|'m|'d|') /g, '$1 $2 '],
  [/([^' ])('ll|'re|'ve|n't) /g, '$1 $2 '],
  // Words that are really two words
  [contraction('can', 'not'), ' $1 $2 '],
  [contraction('d', "'ye"), ' $1 $2 '],
  [contraction('gim', 'me'), ' $1 $2 '],
  [contraction('gon', 'na'), ' $1 $2 '],
  [contraction('got', 'ta'), ' $1 $2 '],
  [contraction('lem', 'me'), ' $1 $2 '],
  [contraction('more', "'n"), ' $1 $2 '],
  [contraction('wan', 'na', String.raw`(?=\s)`), ' $1 $2 '],
  [new RegExp(` ('t)(is|was)${NOT_BEFORE_LETTER}`, 'gu'), ' $1 $2 '],
];

/** Whether the period after `word` belongs to the word, as in "dr." or the initial "j.". */
function isAbbreviation(word: string): boolean {
  const type = word.slice(word.lastIndexOf('-') + 1);
  return ABBREVIATIONS.has(word) || ABBREVIATIONS.has(type) || /^\p{L}$/u.test(word);
}

function splitSentences(text: string): string[] {
  const sentences: string[] = [];
  let start = 0;
  // A word, its period, and any closing quotes or brackets that end with it.
  for (const match of text.matchAll(/([^\s("`{[:;&#*@)}\],?!]*[^\s.])\.(["')\]}]+(?=\s|$)|(?=\s|[)";}\]*:@'({[!?]))/g)) {
    if (isAbbreviation(match[1]!)) continue;
    const end = match.index + match[0].length;
    sentences.push(text.slice(start, end));
    start = end;
  }
  sentences.push(text.slice(start));
  return sentences.map((sentence) => sentence.trim());
}

export function tokenize(text: string): string[] {
  return splitSentences(text).flatMap((sentence) =>
    REPLACEMENTS.reduce((current, [pattern, replacement]) => current.replace(pattern, replacement), sentence)
      .split(/\s+/)
      .filter(Boolean),
  );
}
