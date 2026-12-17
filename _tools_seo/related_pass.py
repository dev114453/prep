#!/usr/bin/env python3
"""Add related-question links to the checked-in question pages."""

import argparse
from collections import Counter, defaultdict
from html import escape
from html.parser import HTMLParser
import math
from pathlib import Path
import re
from urllib.parse import urljoin

from seo_pass import ORIGIN, QUESTION_DIRS, ROOT, local_path

START = "<!--related:start-->"
END = "<!--related:end-->"
BLOCK = re.compile(re.escape(START) + r".*?" + re.escape(END), re.S)
NAV = '<p class="pn">'
MIN_SCORE = 0.10
STOPWORDS = set("""
a an and are as at be been being by can could did do does for from had has have
how if in into is it its may might must of on or should that the their them there
these they this those to was were what when where which who why will with would
you your following true correct best
""".split())


class Question(HTMLParser):
    def __init__(self, path, source):
        super().__init__()
        self.path = path
        self.title = ""
        self.answer = ""
        self.crumbs = []
        self.links = set()
        self.noindex = False
        self.in_title = self.in_answer = self.in_crumbs = False
        self.feed(source)
        self.close()
        self.title = " ".join(self.title.split())
        # The second breadcrumb after the site home is the sub-topic.
        self.topic = self.crumbs[2]
        self.variant = re.sub(r"\d+(?:[.,]\d+)*", "#", self.title.casefold())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()
        if tag == "h1":
            self.in_title = True
        elif tag == "li":
            self.in_answer = "c" in classes
        elif tag == "p":
            self.in_crumbs = "crumbs" in classes
        elif tag == "a" and attrs.get("href"):
            href = local_path(urljoin(f"{ORIGIN}/{self.path}", attrs["href"]))
            if href:
                self.links.add(href)
                if self.in_crumbs:
                    self.crumbs.append(href)
        elif tag == "meta" and attrs.get("name", "").lower() in ("robots", "googlebot"):
            directives = re.split(r"[\s,]+", attrs.get("content", "").lower())
            self.noindex |= bool({"noindex", "none"}.intersection(directives))

    def handle_endtag(self, tag):
        if tag == "h1":
            self.in_title = False
        elif tag == "li":
            self.in_answer = False
        elif tag == "p":
            self.in_crumbs = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_answer:
            self.answer += data

    @property
    def label(self):
        title = self.title
        if self.path.split("/")[0] in ("ham", "canada-ham"):
            prefix = Path(self.path).stem.upper() + ": "
            if not title.startswith(prefix):
                title = prefix + title
        return title if len(title) <= 110 else title[:109].rstrip() + "…"


def term_counts(page):
    return Counter(word for word in re.findall(r"[^\W_]+", f"{page.title} {page.answer}".casefold())
                   if len(word) > 1 and not word.isdecimal() and word not in STOPWORDS)


def related_questions(pages):
    """Rank by cosine similarity of normalized TF-IDF vectors within one exam."""
    counts = {path: term_counts(page) for path, page in pages.items()}
    frequency = Counter(word for terms in counts.values() for word in terms)
    idf = {word: 1 + math.log((1 + len(pages)) / (1 + df)) for word, df in frequency.items()}
    vectors = {}
    postings = defaultdict(list)
    for path, terms in counts.items():
        weights = {word: (1 + math.log(count)) * idf[word] for word, count in terms.items()}
        norm = math.sqrt(sum(weight * weight for weight in weights.values()))
        vectors[path] = {word: weight / norm for word, weight in weights.items()}
        if not pages[path].noindex:
            for word, weight in vectors[path].items():
                postings[word].append((path, weight))

    for path, page in pages.items():
        scores = defaultdict(float)
        for word, weight in vectors[path].items():
            for target, target_weight in postings[word]:
                scores[target] += weight * target_weight
        selected = []
        variants = {page.variant}
        same_topic = 0
        for target in sorted(scores, key=lambda target: (-scores[target], target)):
            if scores[target] < MIN_SCORE:
                break
            candidate = pages[target]
            if target == path or target in page.links or candidate.variant in variants:
                continue
            same = candidate.topic == page.topic
            if same and same_topic == 2:
                continue
            same_topic += same
            selected.append(candidate)
            variants.add(candidate.variant)
            if len(selected) == 5:
                break
        yield path, selected if len(selected) - same_topic >= 3 else []


def update_exam(directory, check):
    paths = sorted((ROOT / directory / "q").glob("*.html"))
    sources = {path.relative_to(ROOT).as_posix(): path.read_bytes().decode("utf-8")
               for path in paths}
    base = {path: BLOCK.sub("", source) for path, source in sources.items()}
    pages = {path: Question(path, source) for path, source in base.items()}
    changed = with_block = 0
    for path, related in related_questions(pages):
        before, nav, after = base[path].rpartition(NAV)
        if not nav:
            raise ValueError(f"Missing question navigation in {path}")
        block = ""
        if related:
            items = "".join(f'<li><a href="/{escape(page.path)}">{escape(page.label)}</a></li>'
                            for page in related)
            block = f'{START}<h2>Related questions</h2><ul class="rel">{items}</ul>{END}'
            with_block += 1
        updated = before + block + nav + after
        if updated != sources[path]:
            changed += 1
            if not check:
                (ROOT / path).write_bytes(updated.encode("utf-8"))
    print(f"{directory}: {with_block} with block, {len(paths) - with_block} without, "
          f"{changed} files {'would change' if check else 'changed'}")
    return changed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report changes without writing")
    parser.add_argument("--only", choices=QUESTION_DIRS, help="Limit the pass to one exam directory")
    args = parser.parse_args()
    directories = (args.only,) if args.only else QUESTION_DIRS
    changed = sum(update_exam(directory, args.check) for directory in directories)
    return int(args.check and changed > 0)


if __name__ == "__main__":
    raise SystemExit(main())
