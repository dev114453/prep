"""Audit the related-question pass with python3 -B -m unittest discover -s _tools_seo."""

from collections import Counter
from html import escape
import random
import re
import subprocess
import sys
import unittest

from related_pass import BLOCK, END, NAV, QUESTION_DIRS, ROOT, START, Question

ITEM = re.compile(r'<li><a href="/([^"]+)">([^<]+)</a></li>')


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


class RelatedQuestionsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sources = {}
        cls.pages = {}
        for directory in QUESTION_DIRS:
            for file in sorted((ROOT / directory / "q").glob("*.html")):
                path = file.relative_to(ROOT).as_posix()
                source = file.read_bytes().decode("utf-8")
                cls.sources[path] = source
                cls.pages[path] = Question(path, BLOCK.sub("", source))

    def test_links_coverage_and_samples(self):
        indexable = Counter()
        covered = Counter()
        totals = Counter()
        samples = {}
        for path, source in self.sources.items():
            with self.subTest(path=path):
                directory = path.split("/")[0]
                page = self.pages[path]
                totals[directory] += 1
                indexable[directory] += not page.noindex
                matches = list(BLOCK.finditer(source))
                self.assertEqual(source.count(START), len(matches))
                self.assertEqual(source.count(END), len(matches))
                if not matches:
                    continue
                covered[directory] += not page.noindex
                self.assertEqual(len(matches), 1)
                match = matches[0]
                self.assertTrue(source.startswith(NAV, match.end()))
                opening = START + '<h2>Related questions</h2><ul class="rel">'
                closing = '</ul>' + END
                self.assertTrue(match[0].startswith(opening) and match[0].endswith(closing))
                items = match[0][len(opening):-len(closing)]
                links = ITEM.findall(items)
                self.assertEqual(ITEM.sub("", items), "")
                self.assertIn(len(links), range(3, 6))
                seen = {path} | page.links
                variants = {page.variant}
                same_topic = 0
                for href, label in links:
                    self.assertTrue((ROOT / href).is_file(), href)
                    self.assertTrue(href.startswith(f"{directory}/q/"), href)
                    self.assertNotIn(href, seen)
                    seen.add(href)
                    target = self.pages[href]
                    self.assertFalse(target.noindex, href)
                    self.assertNotIn(target.variant, variants)
                    variants.add(target.variant)
                    self.assertEqual(label, escape(target.label))
                    same_topic += page.topic == target.topic
                self.assertLessEqual(same_topic, 2)
                self.assertGreaterEqual(len(links) - same_topic, 3)
                if len(links) == 5 and not page.noindex:
                    samples.setdefault(directory, []).append((path, links))

        print("\nBlock coverage")
        for directory in QUESTION_DIRS:
            count = sum(1 for path, source in self.sources.items()
                        if path.startswith(directory + "/") and START in source)
            print(f"  {directory}: {count} with, {totals[directory] - count} without"
                  f" ({covered[directory]}/{indexable[directory]} indexable)")
        total_covered = sum(covered.values())
        total_indexable = sum(indexable.values())
        print(f"  Indexable coverage: {total_covered}/{total_indexable}"
              f" ({total_covered / total_indexable:.2%})")
        self.assertGreaterEqual(total_covered / total_indexable, 0.8)
        rng = random.Random(42)
        print("\nSample related titles")
        for directory in QUESTION_DIRS:
            for path, links in rng.sample(samples[directory], 2):
                print(f"  {path} — {self.pages[path].title}")
                for href, _ in links:
                    print(f"    - {self.pages[href].label}")

    def test_bytes_outside_markers(self):
        # Compare the rollout itself to its parent. Later site redesigns are
        # independent changes. Check local edits against the current HEAD too.
        rollout = git("log", "-1", "--diff-filter=A", "--format=%H", "--",
                      "_tools_seo/related_pass.py").decode().strip()
        baseline = f"{rollout}^" if rollout else "HEAD"
        for path in random.Random(42).sample(sorted(self.sources), 20):
            with self.subTest(path=path):
                source = git("show", f"{rollout}:{path}").decode("utf-8") if rollout else self.sources[path]
                self.assertEqual(BLOCK.sub("", source).encode("utf-8"),
                                 git("show", f"{baseline}:{path}"))
                current = git("show", f"HEAD:{path}").decode("utf-8")
                self.assertEqual(BLOCK.sub("", self.sources[path]), BLOCK.sub("", current))
        print(f"\n20 sampled pages match {baseline} outside the markers.")

    def test_second_run_and_check(self):
        for args in (["--check"], []):
            result = subprocess.run(
                [sys.executable, "-B", "_tools_seo/related_pass.py", *args],
                cwd=ROOT, capture_output=True, text=True,
            )
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertEqual(len(result.stdout.splitlines()), len(QUESTION_DIRS))
            suffix = "0 files would change" if args else "0 files changed"
            for line in result.stdout.splitlines():
                self.assertTrue(line.endswith(suffix), line)
            print(f"\n{result.stdout}", end="")
        for path, source in self.sources.items():
            self.assertEqual((ROOT / path).read_bytes(), source.encode("utf-8"), path)


if __name__ == "__main__":
    unittest.main()
