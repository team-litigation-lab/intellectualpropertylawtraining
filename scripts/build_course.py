"""Merge content/dayN.json into data/course.js (window.COURSE) and validate it."""
import json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
days, errors = [], []
APPS = {"mail", "phone", "docs", "notes", "calendar", "time", "tasks", "marks", "status", "fees", "copyright", "assign"}
def tidy(s):
    # the same tidy as js/ip-desk.js: lower case, plain dashes and quotes, spaces squeezed, " - " around spaced dashes
    s = str(s).lower()
    s = re.sub("[\u2010-\u2015\u2212]", "-", s)
    s = re.sub("[\u2018\u2019]", "'", s); s = re.sub("[\u201c\u201d]", '"', s)
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"\s+-\s*|\s*-\s+", " - ", s)
    return s if re.search(r"\b(inc|co|llc|ltd)\.$", s) else re.sub(r"[.;]$", "", s)
def check_task(n, a, t):
    p = t.get("prompt", "?")[:60]
    if t.get("type") not in ("mc", "multi", "order", "fields", "number"): errors.append(f"day{n} {a['id']}: unknown task type {t.get('type')}: {p}")
    if not t.get("explanation"): errors.append(f"day{n} {a['id']}: task has no explanation (feedback): {p}")
    if t.get("app") not in APPS: errors.append(f"day{n} {a['id']}: task app {t.get('app')!r} is not a desk app: {p}")
    if t.get("type") == "fields":
        if not t.get("fields"): errors.append(f"day{n} {a['id']}: fields task has no fields: {p}")
        for fl in t.get("fields", []):
            if not fl.get("label") or not fl.get("answer"): errors.append(f"day{n} {a['id']}: field needs label and answer: {p}")
            try: ok = re.search(fl["re"], tidy(fl.get("answer", "")))
            except (re.error, KeyError) as e: errors.append(f"day{n} {a['id']}: bad regex in {fl.get('label')}: {e}"); continue
            if not ok: errors.append(f"day{n} {a['id']}: answer {fl.get('answer')!r} fails its own check ({fl.get('label')})")
            if "(?i" in fl["re"] or "(?P" in fl["re"]: errors.append(f"day{n} {a['id']}: regex uses Python-only syntax ({fl.get('label')})")
    if t.get("type") == "number":
        if not isinstance(t.get("answer"), (int, float)) or not isinstance(t.get("tol"), (int, float)) or t["tol"] < 0:
            errors.append(f"day{n} {a['id']}: number task needs a numeric answer and tol >= 0: {p}")
for f in sorted((root / "content").glob("day[0-9]*.json"), key=lambda p: int(p.stem[3:])):
    d = json.loads(f.read_text(encoding="utf-8"))
    n = d["day"]
    count = len(list((root / f"assets/slides/day{n}").glob("*.webp")))
    if len(d["slides"]) != count:
        errors.append(f"day{n}: {len(d['slides'])} slide entries vs {count} images")
    lab, kc, tk = d.get("practiceLab"), d.get("knowledgeCheck", []), d.get("takeaways", [])
    if len(kc) != 20: errors.append(f"day{n}: knowledgeCheck has {len(kc)} questions, expected 20")
    if len(tk) != 2: errors.append(f"day{n}: takeaways has {len(tk)} prompts, expected 2")
    if not lab or len(lab.get("activities", [])) != 5: errors.append(f"day{n}: practiceLab needs 5 activities")
    for a in (lab or {}).get("activities", []):
        if sum(t.get("type") in ("mc", "multi", "order") for t in a["tasks"]) < 4: errors.append(f"day{n} {a['id']}: expected the 4 skill tasks")
        if not any(t.get("type") in ("fields", "number") for t in a["tasks"]): errors.append(f"day{n} {a['id']}: no hands-on (fields/number) task")
        for t in a["tasks"]: check_task(n, a, t)
    for r in d.get("trademarkRecords", []):
        if not all(r.get(k) for k in ("mark", "sn", "cls", "goods", "owner", "status")): errors.append(f"day{n}: trademark record incomplete: {r.get('mark')}")
    items = kc + [t for a in (lab or {}).get("activities", []) for t in a["tasks"] if t.get("type") in ("mc", "multi", "order")]
    for q in items:
        refs = [q.get("slideRef")] if q.get("slideRef") else []
        if any(not 1 <= r <= len(d["slides"]) for r in refs): errors.append(f"day{n}: slideRef out of range in {q.get('q') or q.get('prompt')}")
        if q.get("type") == "order":
            if len(q["items"]) < 3: errors.append(f"day{n}: order task too short: {q['prompt']}")
            continue
        ans = q["answer"] if isinstance(q["answer"], list) else [q["answer"]]
        if any(a >= len(q["options"]) for a in ans):
            errors.append(f"day{n}: answer out of range in {q.get('q') or q.get('prompt')}")
    d.pop("quiz", None); d.pop("lab", None)
    for u in d.get("updates", []):
        if any(not 1 <= s <= len(d["slides"]) for s in u["slides"]):
            errors.append(f"day{n}: update '{u['title']}' points at a missing slide")
    days.append(d)
if errors:
    sys.exit("\n".join(errors))
out = "window.COURSE = " + json.dumps({**json.loads((root / "content/course.json").read_text(encoding="utf-8")), "days": days}, ensure_ascii=False, separators=(",", ":")) + ";\n"
(root / "data/course.js").write_text(out, encoding="utf-8")
print(f"wrote data/course.js: {len(days)} days, {sum(len(d['slides']) for d in days)} slides")
