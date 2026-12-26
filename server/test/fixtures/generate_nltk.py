"""Export NLTK's real output so the TypeScript port can be checked against it.

Run from the repo root, and again whenever the nltk version in requirements.txt changes:

    python server/test/fixtures/generate_nltk.py

Writes the word lists the API uses (server/src/text/*.json) and the expected
results the tests compare with (server/test/fixtures/nltk.json).
"""
from pathlib import Path
import json
import random
import sys

from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
from nltk.tokenize import word_tokenize
from nltk.tokenize.punkt import PunktTokenizer

SERVER = Path(__file__).resolve().parents[2]
SAMPLE_SIZE = 3000

HAND_PICKED_WORDS = """
    a as is us tv ties dies flies skies sky dying lying tying died tied spied tried fly cry try
    news inning innings outing outings canning cannings howe proceed exceed succeed
    enjoy enjoyment play plays happy happily running hopping falling hissing fizzed failing filing
    feed agreed plastered bled sing motoring conflated troubled sized caresses ponies caress cats
    relational conditional rational valency hesitancy digitizer conformably radically differently
    vilely analogously vietnamization predication operator feudalism decisiveness hopefulness
    callousness formality sensitivity sensibility hopefully fully geology analogy theology archaeology
    triplicate formative formalize electricity electrical hopeful goodness revival allowance inference
    airliner gyroscopic adjustable defensible irritant replacement adjustment dependent adoption
    homologous communism activate angularities effective bowdlerize probate rate cease controlling roll
    toy syzygy yes yellow naïve café über straße 東京 россия
""".split()

QUERIES = [
    "", "   ", "the and of", "cats", "Running CATS", "cats, dogs; birds", "cats.", "cats. dogs",
    "cats? dogs! birds", "cats... dogs", "don't cannot gonna", "wanna go", "gimme that", "it's john's we'll they've i'd",
    "can't won't shan't", "state-of-the-art", "c++ node.js", "u.s. news", "dr. smith", "mr. jones and co. ltd.",
    "hello/world", "'quoted' words", '"double quoted" words', "“curly” ‘quotes’ don’t", "«chevrons»", "(cats) [dogs] {birds} <fish>",
    "cats--dogs", "user@example.com #tag $5 50% a&b", "3.14 cats:dogs cats: dogs 10:30", "cats* *dogs", "'tis the season 'twas",
    "web3 h2o covid19", "naïve café", "日本語 検索", "поиск в интернете", "``backticks`` here", "rock 'n roll", "more'n that",
    "cats.)", "(cats.) dogs", "cats.\" dogs", "a.b.c", "e.g. cats", "cats . dogs", "d'ye know", "écannot", "\tcats\ndogs", "_cats_",
    "%", "100% cats_dogs", "' OR 1=1 --",
]


def random_queries(words, rng, count):
    glue = [" "] * 12 + [", ", ". ", "? ", "! ", " - ", "--", "/", "'s ", "n't ", " (", ") ", ' "', '" ', "' ", " '", "; ", ": ", "... ", "’s ", " & ", "."]
    for _ in range(count):
        parts = []
        for _ in range(rng.randint(1, 6)):
            parts += [rng.choice(words), rng.choice(glue)]
        yield "".join(parts)


def search_words(text):
    """The same steps as indexing/indexer.py."""
    stop_words = set(stopwords.words("english"))
    stemmer = PorterStemmer()
    return [
        stemmer.stem(word)
        for word in word_tokenize(text.lower())
        if word.isalpha() and word not in stop_words
    ]


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=0, sort_keys=isinstance(value, dict)) + "\n", encoding="utf-8", newline="\n")


def main():
    # "--all" checks the whole vocabulary and more queries. Its output is large, so do not commit it.
    everything = "--all" in sys.argv
    out = Path(sys.argv[sys.argv.index("--all") + 1]) if everything else SERVER / "test/fixtures/nltk.json"

    punkt = PunktTokenizer("english")._params
    vocabulary = sorted(word for word in punkt.ortho_context if word.isalpha())
    rng = random.Random(1)
    words = vocabulary if everything else rng.sample(vocabulary, SAMPLE_SIZE)
    stemmer = PorterStemmer()

    queries = QUERIES + list(random_queries(vocabulary, rng, 20000 if everything else 400))
    write_json(out, {
        "stems": {word: stemmer.stem(word) for word in [*HAND_PICKED_WORDS, *words]},
        "queries": [[query, search_words(query)] for query in queries],
    })

    if not everything:
        write_json(SERVER / "src/text/stopwords.json", sorted(stopwords.words("english")))
        write_json(SERVER / "src/text/abbreviations.json", sorted(punkt.abbrev_types))


if __name__ == "__main__":
    main()
