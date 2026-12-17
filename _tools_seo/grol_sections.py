#!/usr/bin/env python3
"""Generate the GROL section pages, hub links and core sitemap entries."""
import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://prep.start21.online"
HUB = "/fcc-grol-exam.html"
HUB_NAME = "FCC GROL Practice Test and Exam Guide"
APP = (
    "https://play.google.com/store/apps/details?id=com.developer1021.grol"
    "&referrer=utm_source%3Dweb%26utm_medium%3Dsection%26utm_campaign%3Dgrol"
)
INTROS = {
    1: (
        "Element 1 is the Basic Radio Law and Operating Practice exam. It covers the rules "
        "and procedures a marine radio operator needs to recognize when using a station aboard a "
        "vessel. It is one of the two written elements required for the FCC General Radiotelephone "
        "Operator License (GROL). The real Element 1 exam has 24 multiple-choice questions. You need "
        "18 correct answers to pass. This practice test uses the same length and pass mark and draws "
        "one question from each of the 24 groups in the site's Element 1 pool.",
        "The pool divides the material into four areas. Rules and Regulations covers station and "
        "operator responsibilities. Communications Procedures deals with how operators identify "
        "stations, handle calls and give urgent traffic the attention it requires. Equipment "
        "Operations focuses on the controls and functions an operator uses on board. Other Equipment "
        "takes in devices used for purposes such as alerting or locating a vessel. As you review, "
        "connect each device with the job it performs and each procedure with the situation that "
        "calls for it.",
        "Start with a full practice test and note where you hesitated, even if you answered correctly. "
        "For procedure questions, try describing who initiates the call, who should respond and what "
        "information needs to be exchanged. For equipment questions, write down what the operator "
        "can observe or control. This gives you a way to reason through unfamiliar wording on the "
        "next attempt. If several misses come from one area, use the topic links below to review that "
        "part of the pool before taking another full test.",
        "Give yourself a margin above the passing score. After each attempt, revisit the questions "
        "you missed and explain the correct choice in your own words. Then try a fresh draw to see "
        "whether you can apply the same rule to a different question from the group. When your "
        "scores are consistently above the pass mark, move on to Element 3 and keep Element 1 in "
        "your review rotation.",
    ),
    3: (
        "Element 3 is the technical exam for the FCC General Radiotelephone Operator License "
        "(GROL). It tests the electronics and radio knowledge used to operate, install, maintain and "
        "repair commercial radio equipment. The real exam has 100 multiple-choice questions, and "
        "you need 75 correct answers to pass. This practice test uses the same length and pass mark "
        "and draws one question from each of the 100 groups in the site's Element 3 pool. Allow "
        "time to finish a full attempt and review your answers afterward.",
        "Begin with electrical principles, electrical math, components and circuits. Those topics "
        "give you the vocabulary for understanding what happens inside a receiver or transmitter. "
        "For calculation questions, write down the known quantities with their units, decide what "
        "the question asks for and check that the result has the expected units. When a question "
        "includes a diagram, trace the connections before looking at the answer choices. Review "
        "digital logic alongside circuit fundamentals so that you can recognize how a change at an "
        "input affects the output.",
        "The pool also covers modulation, antennas, power sources and equipment used in aircraft "
        "and marine settings. Satellite communications, radar and safety appear alongside installation, "
        "maintenance and repair. For troubleshooting questions, follow the signal through the system "
        "and think about what each stage should do. Use any symptom in the question to narrow down "
        "which stage is involved. This approach helps when two choices name plausible components "
        "but only one fits the symptom.",
        "Use a full practice attempt to decide which topics need more work. During review, distinguish "
        "a calculation error from a gap in your understanding of a component or system. Rework the "
        "calculations on paper and use the topic links below to revisit the concepts you missed. "
        "Then take another full test and see whether your score holds up across a fresh set of "
        "questions. Plan separate practice for Element 1, which covers marine radio law and operating "
        "procedures and is also required for the GROL.",
    ),
}


def section_path(element):
    return f"/grol/element-{element}-practice-test.html"


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def write(path, source):
    target = ROOT / path
    if not target.exists() or read(path) != source:
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(source, encoding="utf-8")


def structured_data(data):
    return '<script type="application/ld+json">' + json.dumps({
        "@context": "https://schema.org", **data,
    }) + "</script>"


def section_page(element, config, topics, template):
    part_id = f"e{element}"
    part = config["parts"][part_id]
    title = f"Free FCC GROL Element {element} Practice Test"
    topic_name = part["title"].split(": ", 1)[1]
    description = (
        f"Practice FCC GROL Element {element} ({topic_name}) with "
        f"{part['n']} questions and {part['pass']} correct to pass."
    )
    url = SITE + section_path(element)
    cta = f'<b>Study on your phone.</b> Get the <a href="{escape(APP)}">FCC GROL app for Android</a>.'
    widget = {
        "id": config["id"],
        "data": "/practice/" + config["data"],
        "figBase": "/practice/" + config["figBase"],
        "cta": cta,
        "parts": {part_id: part},
    }
    crumbs = structured_data({
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": i, "name": name, "item": link}
            for i, (name, link) in enumerate([
                ("Start21 Prep", SITE + "/"), (HUB_NAME, SITE + HUB),
                (f"Element {element}", url),
            ], 1)
        ],
    })
    resource = structured_data({
        "@type": "LearningResource", "@id": url + "#resource", "name": title,
        "url": url, "description": description, "inLanguage": "en",
        "isAccessibleForFree": True, "learningResourceType": "Practice test",
        "educationalUse": "Practice",
        "provider": {"@type": "Organization", "name": "Start21 Prep", "url": SITE + "/"},
    })
    # Reuse the December section page's metadata layout, styling, analytics and navigation.
    metadata = template.split("<style>", 1)[0]
    old_title = re.search(r"<title>(.*?)</title>", metadata)[1]
    old_description = re.search(r'<meta name="description" content="([^"]+)"', metadata)[1]
    old_url = re.search(r'<link rel="canonical" href="([^"]+)"', metadata)[1]
    metadata = metadata.replace(old_title, escape(title)).replace(
        old_description, escape(description)
    ).replace(old_url, url)
    style = re.search(r"<style>.*?</style>", template, re.S)[0]
    analytics = re.search(r"<script>.*?</script>", template, re.S)[0]
    header = re.search(r"<body><header.*?</header>", template, re.S)[0]
    footer = re.search(r'<a href="/terms.html">.*?</footer>', template, re.S)[0]
    topic_links = "\n".join(
        f'<li><a href="/study/grol-{topic["id"].lower()}.html">'
        f'{topic["id"]} · {escape(topic["title"])}</a></li>'
        for topic in topics if topic["id"].startswith(str(element))
    )
    intro = "\n".join(f"<p>{escape(paragraph)}</p>" for paragraph in INTROS[element])
    sibling = 3 if element == 1 else 1
    return f"""{metadata}{style}
{analytics}
<script>window.EXAM={json.dumps(widget)};</script>
<script src="/practice/practice.js" defer></script>
<script src="/ads.js" async></script>
{crumbs}
{resource}
</head>
{header}
<main>
<p class="crumbs"><a href="/">Start21 Prep</a> › <a href="{HUB}">FCC GROL</a> › Element {element}</p>
<h1>{title}</h1>
{intro}
<div id="app"><p>Loading questions…</p></div>
<noscript>Turn on JavaScript to take the practice test, or browse the question pool by topic below.</noscript>
<div class="cta">{cta}</div>
<h2>Read the Element {element} questions by topic</h2>
<ul class="grid">
{topic_links}
</ul>
<h2>More FCC GROL practice</h2>
<ul class="grid">
<li><a href="{HUB}">{HUB_NAME}</a></li>
<li><a href="{section_path(sibling)}">FCC GROL Element {sibling} Practice Test</a></li>
</ul>
</main>
<footer>{footer}
</body></html>
"""


def main():
    practice = read("practice/fcc-grol-practice-test.html")
    config = json.loads(re.search(r"window\.EXAM=(\{.*?\});</script>", practice)[1])
    topics = json.loads(read("practice/" + config["data"]))["subelements"]
    template = read("part107/airspace-practice-test.html")
    for element in INTROS:
        write(section_path(element).lstrip("/"), section_page(element, config, topics, template))

    hub = read(HUB.lstrip("/"))
    start, end = "<!-- grol-sections:start -->", "<!-- grol-sections:end -->"
    links = "\n".join(
        f'<li><a href="{section_path(element)}">FCC GROL Element {element} Practice Test</a></li>'
        for element in INTROS
    )
    block = f'{start}\n<h2>Practice by exam element</h2>\n<ul class="grid">\n{links}\n</ul>\n{end}'
    if start in hub:
        hub = re.sub(re.escape(start) + r".*?" + re.escape(end), lambda _: block, hub, flags=re.S)
    else:
        anchor = "<h2>GROL exam at a glance</h2>"
        hub = hub.replace(anchor, "\n" + block + "\n" + anchor, 1)
    write(HUB.lstrip("/"), hub)

    sitemap = read("sitemap-core.xml")
    anchor = f"<url><loc>{SITE}{HUB}</loc></url>"
    entries = [f"<url><loc>{SITE}{section_path(element)}</loc></url>" for element in INTROS]
    for entry in entries:
        sitemap = sitemap.replace(entry, "")
    write("sitemap-core.xml", sitemap.replace(anchor, anchor + "".join(entries), 1))


if __name__ == "__main__":
    main()
