#!/usr/bin/env python3
"""Update the checked-in exam pages and audit their local search signals."""

from collections import Counter, defaultdict
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = "https://prep.start21.online"
START, END = "<!-- seo-hub:start -->", "<!-- seo-hub:end -->"
BLOCK = re.compile(r"\n" + START + r".*?" + END + r"\n", re.S)
NOINDEX = '<meta name="robots" content="noindex,follow">'
QUESTION_DIRS = ("ham", "canada-ham", "part107", "epa608", "cdl")
QUESTION_SITEMAPS = ("sitemap-questions.xml", "sitemap-ham-questions.xml",
                     "sitemap-cert-questions.xml")
WORD = re.compile(r"[^\W_]+(?:[’'-][^\W_]+)*")


class Page(HTMLParser):
    def __init__(self, path, source):
        super().__init__()
        self.links = set()
        self.crumbs = []
        self.title = ""
        self.words = 0
        self.noindex = False
        self.has_ads = False
        self.path = path
        self.in_crumbs = self.in_title = self.in_bold = self.in_why = False
        self.label = self.explanation = ""
        self.feed(source)
        self.close()
        self.title = " ".join(self.title.split())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a" and attrs.get("href"):
            href = local_path(urljoin(ORIGIN + "/" + self.path, attrs["href"]))
            if href:
                self.links.add(href)
                if self.in_crumbs:
                    self.crumbs.append(href)
        elif tag == "p":
            self.in_crumbs = "crumbs" in attrs.get("class", "").split()
        elif tag in ("b", "strong"):
            self.in_bold = True
            self.label = ""
        elif tag == "h1":
            self.in_title = True
        elif tag == "meta" and attrs.get("name", "").lower() in ("robots", "googlebot"):
            directives = re.split(r"[\s,]+", attrs.get("content", "").lower())
            self.noindex |= bool({"noindex", "none"}.intersection(directives))
        elif tag == "script":
            self.has_ads |= attrs.get("src") == "/ads.js"

    def handle_endtag(self, tag):
        if tag == "p":
            self.in_crumbs = self.in_why = False
            self.words = max(self.words, len(WORD.findall(self.explanation)))
            self.explanation = ""
        elif tag in ("b", "strong"):
            self.in_bold = False
            if self.label.strip() == "Why:":
                self.in_why = True
        elif tag == "h1":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_bold:
            self.label += data
        if self.in_why:
            self.explanation += data


def local_path(url):
    parsed = urlsplit(url)
    if parsed.netloc != urlsplit(ORIGIN).netloc:
        return None
    path = unquote(parsed.path).lstrip("/")
    return path + "index.html" if not path or path.endswith("/") else path


def write(path, source):
    (ROOT / path).write_text(source, encoding="utf-8")


def page_url(path):
    return "/" + path.removesuffix("index.html") if path.endswith("/index.html") else f"/{path}"


def link(path, label):
    return f'<a href="{escape(page_url(path))}">{escape(label)}</a>'


def listing(paths, label, css=""):
    return f"<ul{css}>\n" + "".join(
        f"<li>{link(path, label(path))}</li>\n" for path in sorted(paths)
    ) + "</ul>\n"


def question_lists(questions, topic_for, pages):
    groups = defaultdict(list)
    for path in questions:
        groups[topic_for[path]].append(path)
    if not groups:
        return ""
    return "<h2>Question pages</h2>\n" + "".join(
        f"<details><summary>{escape(pages[topic].title)} ({len(paths)})</summary>\n"
        + listing(paths, lambda path: Path(path).stem.upper(), ' class="topics"')
        + "</details>\n"
        for topic, paths in sorted(groups.items())
    )


def with_block(source, body):
    # The older ham templates use a wrapper div in place of main.
    end = "</main>" if "</main>" in source else "<footer"
    before, after = source.rsplit(end, 1)
    return before + f"\n{START}\n{body}{END}\n" + end + after


def main():
    sources = {p.relative_to(ROOT).as_posix(): p.read_text(encoding="utf-8")
               for p in sorted(ROOT.rglob("*.html")) if p.is_file()}
    base = {p: BLOCK.sub("", source) for p, source in sources.items()}
    pages = {p: Page(p, source) for p, source in base.items()}

    hubs = {}
    for prefix, exam in (("tech", "ham-technician"), ("general", "ham-general"),
                         ("extra", "ham-extra"), ("grol", "fcc-grol")):
        hubs[f"{exam}-exam.html"] = {
            p for p in pages if p.startswith(f"study/{prefix}-")
        } | {f"practice/{exam}-practice-test.html"}
    for path in pages:
        if path.count("/") == 1 and path.endswith("/index.html"):
            directory = path.split("/")[0]
            if directory == "einbuergerungstest":
                continue
            sections = {p for p in pages if p.startswith(f"{directory}/questions/")}
            if sections:
                hubs[path] = sections | {
                    p for p in pages if p.count("/") == 1 and p.startswith(directory + "/")
                    and p.endswith(("-practice-test.html", "-practice-exam.html"))
                }

    sections = set().union(*hubs.values())
    questions = {p.relative_to(ROOT).as_posix() for directory in QUESTION_DIRS
                 for p in (ROOT / directory / "q").glob("*.html")}
    by_hub = defaultdict(set)
    members = {p: pages[p].links & questions for p in sections
               if "/questions/" in p or p.startswith("study/")}
    topic_for = {q: p for p in sorted(members) for q in members[p]}

    for q in sorted(questions):
        # Breadcrumbs identify the exam and its primary section or CDL practice test.
        _, hub, primary = pages[q].crumbs[:3]
        assert primary in hubs[hub], (q, primary)
        by_hub[hub].add(q)
        topic_for.setdefault(q, primary)
        members.setdefault(primary, set()).add(q)

    weak = set()
    candidates = {}
    for hub in hubs:
        candidates[hub] = sorted((q for q in by_hub[hub] if pages[q].words < 12),
                                 key=lambda q: (pages[q].words, q))
        weak.update(candidates[hub][:len(by_hub[hub]) * 35 // 100])

    indexable = {q for q in questions - weak if not pages[q].noindex}
    before = Counter()
    for path, page in pages.items():
        if "/q/" not in path:
            before.update(page.links & questions)
    inbound = before.copy()
    updated = {}

    for hub, children in sorted(hubs.items()):
        exam_questions = by_hub[hub] & indexable
        for section in sorted(children):
            name = Path(section).stem
            relevant = members.get(section, set())
            if section.startswith("practice/"):
                relevant = exam_questions
            elif name.endswith(("-practice-test", "-practice-exam")) and section not in members:
                prefix = re.sub(r"-practice-(test|exam)$", "", name)
                relevant = {q for q in exam_questions
                            if Path(topic_for[q]).stem == prefix
                            or Path(topic_for[q]).stem.startswith(prefix + "-")}

            missing = (relevant & indexable) - pages[section].links
            content = f"<p>{link(hub, pages[hub].title)}</p>\n<h2>Related study topics</h2>\n"
            content += listing(children - {section}, lambda p: pages[p].title)
            content += question_lists(missing, topic_for, pages)
            updated[section] = with_block(base[section], content)
            inbound.update(missing)

        # Use the hub as a second source for topics without their own practice test.
        missing = {q for q in exam_questions if inbound[q] < 2} - pages[hub].links
        content = "<h2>Study by topic</h2>\n"
        content += listing(children, lambda p: pages[p].title, ' class="grid"')
        content += question_lists(missing, topic_for, pages)
        updated[hub] = with_block(base[hub], content)
        inbound.update(missing)

    assert all(inbound[q] >= 2 for q in indexable)
    for q in weak:
        if not pages[q].noindex:
            assert "</head>" in base[q], q
            updated[q] = base[q].replace("</head>", NOINDEX + "</head>", 1)

    after = before.copy()
    for path, source in updated.items():
        page = Page(path, source)
        assert page.has_ads == pages[path].has_ads, path
        if path not in questions:
            after.update((page.links - pages[path].links) & questions)
    assert after == inbound

    for file in sorted(ROOT.glob("sitemap*.xml")):
        source = file.read_text(encoding="utf-8")
        filtered = source
        if file.name in QUESTION_SITEMAPS:
            filtered = re.sub(
                r"<url>\s*<loc>([^<]+)</loc>.*?</url>",
                lambda match: "" if local_path(match[1]) in weak else match[0],
                source, flags=re.S,
            )
        for loc in ElementTree.fromstring(filtered).iterfind(".//{*}loc"):
            path = local_path(loc.text)
            assert path and not path.startswith("_tools_seo/") and (ROOT / path).is_file(), loc.text
            assert path not in weak and (path not in pages or not pages[path].noindex), loc.text
        if filtered != source:
            updated[file.name] = filtered

    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    rule = "Disallow: /_tools_seo/"
    if rule not in robots.splitlines():
        robots = robots.replace("User-agent: *\n", f"User-agent: *\n{rule}\n", 1)
    assert rule in robots.splitlines()
    updated["robots.txt"] = robots

    report = [
        "# Exam SEO pass", "",
        "WEAK means fewer than 12 words in the visible Why explanation, including missing explanations.",
        "Selection is capped at 35% per exam hub, rounded down, ordered by word count then URL.",
        "An exam hub with zero standalone question URLs has its questions on study or practice pages.", "",
        "| Exam hub | Question URLs | Under 12 words | WEAK selected | Sample WEAK URLs |",
        "| --- | ---: | ---: | ---: | --- |",
    ]
    samples = []
    for hub in sorted(hubs):
        selected = [q for q in candidates[hub] if q in weak]
        examples = ", ".join(f"[{Path(q).stem}]({ORIGIN}/{q})" for q in selected[:3])
        report.append(f"| [{hub}]({ORIGIN}{page_url(hub)}) | {len(by_hub[hub])} | "
                      f"{len(candidates[hub])} | {len(selected)} | {examples or '—'} |")
        samples.extend(sorted(by_hub[hub] & indexable)[:1] + selected[:1])
    report.extend([
        f"| **Total** | **{len(questions)}** | **{sum(map(len, candidates.values()))}** | "
        f"**{len(weak)}** | |", "",
        f"{len(indexable)} question URLs are indexable. "
        f"{len(questions - weak - indexable)} other URLs already carried noindex.", "",
        "## Inbound links for 10 question URLs", "",
        "Counts are distinct non-question HTML pages with a link to the URL.",
        "The baseline excludes the generated blocks so the comparison is repeatable.", "",
        "| Question URL | Why words | WEAK | Before | After |",
        "| --- | ---: | --- | ---: | ---: |",
    ])
    samples.extend(sorted(indexable - set(samples))[:max(0, 10 - len(samples))])
    for q in samples[:10]:
        report.append(f"| [/{q}]({ORIGIN}/{q}) | {pages[q].words} | "
                      f"{'Yes' if q in weak else 'No'} | {before[q]} | {after[q]} |")
    updated["_tools_seo/REPORT.md"] = "\n".join(report) + "\n"

    changed = 0
    for path, source in updated.items():
        file = ROOT / path
        if not file.exists() or file.read_text(encoding="utf-8") != source:
            write(path, source)
            changed += 1
    print(f"{len(hubs)} hubs, {len(sections)} study/practice pages, {len(weak)} WEAK, "
          f"{len(indexable)} indexable, {changed} files changed")


if __name__ == "__main__":
    main()
