# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["estnltk==1.7.5"]
# ///
"""Lemmatise Estonian text with Vabamorf (EstNLTK 1.7.5), DESIGN.md 4.3.

Usage, from the project root:
  uv run scripts/lemmatize.py --texts ID...  fill `tokens` of every segment of content/texts/ID.json
  uv run scripts/lemmatize.py --stdin        JSON list of strings on stdin -> JSON list of token lists

A token is {"f": form, "l": lemma, "p": part of speech, "alt": [other lemmas], "parts": [compound parts]}.
A comparative or superlative ("soojem", p == "C"; "suurim", p == "U") also lists its positive in "alt".
Lemmas are lower-cased except proper names (p == "H"). When Vabamorf keeps several analyses, "l" is the
first lemma and "alt" holds the rest; the checks treat a token as known when any of its lemmas is known.
Verbs come in the -ma form (läks -> minema).
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from estnltk import Text

ROOT = Path(__file__).resolve().parent.parent
TEXTS = ROOT / "content" / "texts"


_part_cache: dict[str, str] = {}


def part_lemma(stem: str) -> str:
    """Lemma of the first part of a compound, e.g. "kooli" -> "kool"."""
    if stem not in _part_cache:
        t = Text(stem)
        t.tag_layer(["morph_analysis"])
        w = t.morph_analysis[0] if len(t.morph_analysis) else None
        _part_cache[stem] = (w.lemma[0] if w is not None and w.lemma else stem).lower()
    return _part_cache[stem]


def compound_parts(w, lemma: str) -> list[str] | None:
    """Lemmas of the parts of a compound ("koolikott" -> ["kool", "kott"]), or None."""
    roots = w.root_tokens[0] if w.root_tokens else None
    if not roots or len(roots) < 2:
        return None
    roots = [r.replace("=", "").replace("+", "").lower() for r in roots]
    head = "".join(roots[:-1])
    last = lemma[len(head):] if lemma.startswith(head) and len(lemma) > len(head) else roots[-1]
    return [part_lemma(r) for r in roots[:-1]] + [last]


IRREGULAR_DEGREES = {"parem": "hea", "parim": "hea"}
# Adverbs that etLex lists as lemmas of their own but Vabamorf reads as a case form of a noun:
# "näiteks" is the translative of "näide". The form becomes the lemma; the noun stays in "alt".
ADVERB_FORMS = {"näiteks": "näide"}
_positive_cache: dict[str, str | None] = {}


def positive_of(lemma: str) -> str | None:
    """The positive of a comparative or superlative ("soojem" -> "soe", "suurim" -> "suur").

    Vabamorf gives comparatives and superlatives as their own lemmas. The degree is built on the
    genitive stem plus -m (suure-m, kalli-m, sooja-m > soojem) or on the plural stem plus -m (suuri-m),
    so the stem without -m, read by Vabamorf as an adjective form, names the positive.
    """
    if lemma in IRREGULAR_DEGREES:
        return IRREGULAR_DEGREES[lemma]
    if lemma in _positive_cache:
        return _positive_cache[lemma]
    found = None
    if lemma.endswith("m") and len(lemma) > 3:
        stem = lemma[:-1]
        candidates = [stem] + ([stem[:-1] + "a"] if stem.endswith("e") else [])
        for c in candidates:
            t = Text(c)
            t.tag_layer(["morph_analysis"])
            if not len(t.morph_analysis):
                continue
            w = t.morph_analysis[0]
            for lem, pos in zip(w.lemma, w.partofspeech):
                if pos == "A" and lem:
                    found = lem.lower()
                    break
            if found:
                break
    _positive_cache[lemma] = found
    return found


def tokens_of(text: str) -> list[dict]:
    if not text.strip():
        return []
    t = Text(text)
    t.tag_layer(["morph_analysis"])
    out = []
    for w in t.morph_analysis:
        lemmas: list[str] = []
        pos = w.partofspeech[0] if w.partofspeech else ""
        for lemma, p in zip(w.lemma, w.partofspeech):
            lem = lemma if p == "H" else lemma.lower()
            if lem not in lemmas:
                lemmas.append(lem)
        form = w.text.lower()
        if form in ADVERB_FORMS and ADVERB_FORMS[form] in lemmas:
            lemmas = [form] + lemmas
            pos = "D"
        tok = {"f": w.text, "l": None if pos == "Z" else (lemmas[0] if lemmas else None), "p": pos}
        # A comparative or superlative also carries its positive, so "soojem" is known when "soe" is.
        for lemma, p in zip(w.lemma, w.partofspeech):
            if p in ("C", "U"):
                positive = positive_of(lemma.lower())
                if positive and positive not in lemmas:
                    lemmas.append(positive)
        if len(lemmas) > 1 and pos != "Z":
            tok["alt"] = lemmas[1:]
        if pos not in ("Z", "H") and lemmas:
            parts = compound_parts(w, lemmas[0])
            if parts:
                tok["parts"] = parts
        out.append(tok)
    return out


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def dump(path: Path, data) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def cmd_texts(ids: list[str]) -> None:
    for tid in ids:
        path = TEXTS / f"{tid}.json"
        text = load(path)
        for seg in text["segments"]:
            seg["tokens"] = tokens_of(seg["text"])
        dump(path, text)
        print(f"{path.relative_to(ROOT)}: {sum(len(s['tokens']) for s in text['segments'])} tokens")


def cmd_stdin() -> None:
    strings = json.load(sys.stdin)
    json.dump([tokens_of(s) for s in strings], sys.stdout, ensure_ascii=False)


def main() -> None:
    args = sys.argv[1:]
    if args[:1] == ["--texts"] and len(args) > 1:
        cmd_texts(args[1:])
    elif args[:1] == ["--stdin"]:
        cmd_stdin()
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
