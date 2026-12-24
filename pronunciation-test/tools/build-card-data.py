#!/usr/bin/env python3
"""Build data/cards.json and data/cards-data.js for the pronunciation TEST copy.

Sources (read-only):
  - v5 card data:   /workspace/pronunciation-cards/v5-card-fronts/cards-v5.json
  - back verses:    /workspace/pronunciation-cards/v4-card-backs/spelling-verses-44-v4.json
                    (the v5 backs are the v4 backs with only the Listen/Flip spots added)
  - slug list:      tools/audio-recording-list.csv (copy of the Sheet "00 Audio recording list")
"""
import csv, io, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
V5 = "/workspace/pronunciation-cards/v5-card-fronts/cards-v5.json"
BACKS = "/workspace/pronunciation-cards/v4-card-backs/spelling-verses-44-v4.json"
SHEET = os.path.join(HERE, "audio-recording-list.csv")

v5 = json.load(open(V5, encoding="utf-8"))
backs = {c["number"]: c for c in json.load(open(BACKS, encoding="utf-8"))["cards"]}
rows = [r for r in csv.reader(io.StringIO(open(SHEET, encoding="utf-8").read())) if r and r[0].strip().isdigit()]
sheet = {int(r[0]): r for r in rows}

cards = []
for c in sorted(v5["cards"], key=lambda c: c["number"]):
    n = c["number"]
    r = sheet[n]
    slug = c["file"][:-4]
    assert r[4] == slug + ".png" and r[5] == slug + "-back.png", (n, r)
    assert r[6] == slug + "-front.m4a" and r[7] == slug + "-back.m4a", (n, r)
    b = backs[n]
    assert b["backFile"] == slug + "-back.png", (n, b["backFile"])
    cards.append({
        "number": n,
        "slug": slug,
        "group": c["group"],
        "subgroup": c["subgroup"],
        "ipa": c["ipa"],
        "plainCue": c["plainCue"],
        "anchor": c["anchor"],
        "anchorWords": c["anchorWords"],
        "spellings": c["spellings"],
        "howToSay": c["howToSay"],
        "everydayWords": c["everydayWords"],
        "kjbPhrase": c["kjbPhrase"],
        "kjbRef": c["kjbRef"],
        "front": "cards/fronts/" + slug + ".png",
        "back": "cards/backs/" + slug + "-back.png",
        "frontAudio": slug + "-front",
        "backAudio": slug + "-back",
        "ryanClip": "audio/card-%02d.mp3" % n,
        "backVerses": [{"ref": v["ref"], "text": v["text"]} for v in b["verses"]],
    })
assert len(cards) == 44

out = {"title": v5["title"], "accent": v5["accent"], "count": 44, "version": v5.get("version", "v5"), "cards": cards}
with open(os.path.join(ROOT, "data", "cards.json"), "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)
    f.write("\n")
with open(os.path.join(ROOT, "data", "cards-data.js"), "w", encoding="utf-8") as f:
    f.write("/* Same data as data/cards.json, used when the page opens straight from a file (file://). */\n")
    f.write("window.PRONUNCIATION_CARDS = " + json.dumps(out, ensure_ascii=False, indent=2) + ";\n")
print("wrote", len(cards), "cards")
