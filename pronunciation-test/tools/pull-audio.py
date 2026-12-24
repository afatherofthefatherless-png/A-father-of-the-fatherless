#!/usr/bin/env python3
"""Copy Robin's card recordings into the pronunciation TEST copy and rebuild audio/manifest.json.

The Drive folder "Audio recordings" (id 1onsgg4JkPb__7rMKpNbCyev6IM__NU9D, inside
"05 Pronunciation cards") is private, and this computer has no Drive sign-in of its own,
so the files are first downloaded from Drive with the Google Drive connector into a
staging folder. This script then:

  1. reads every audio file in the staging folder (default: tools/drive-audio-staging/),
  2. checks its name (the part before the dot) against the 88 names in
     tools/audio-recording-list.csv (a copy of the Sheet "00 Audio recording list"),
  3. copies new or changed recordings into audio/<slug>-front.<ext> / audio/<slug>-back.<ext>,
  4. removes copies whose Drive file has gone (only files it manages; never the Ryan clips card-NN.mp3),
  5. writes audio/manifest.json, which the page reads to know which sides have Robin's recording.

Usage:
  python3 tools/pull-audio.py                 # use tools/drive-audio-staging/
  python3 tools/pull-audio.py --from DIR      # use another staging folder
  python3 tools/pull-audio.py --check         # report only, change nothing

Name rules: "<slug>-front" or "<slug>-back", any common audio extension
(.m4a .mp3 .wav .aac .ogg .opus .flac .webm .mp4 .caf). Letter case does not matter.
If one side has two files (e.g. .m4a and .mp3), the first in that extension order is used
and the other is reported.
"""
import argparse, csv, io, json, os, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
AUDIO = os.path.join(ROOT, "audio")
MANIFEST = os.path.join(AUDIO, "manifest.json")
NAMES = os.path.join(HERE, "audio-recording-list.csv")
DEFAULT_STAGING = os.path.join(HERE, "drive-audio-staging")
EXTS = [".m4a", ".mp3", ".wav", ".aac", ".ogg", ".opus", ".flac", ".webm", ".mp4", ".caf"]


def expected_names():
    rows = [r for r in csv.reader(io.StringIO(open(NAMES, encoding="utf-8").read())) if r and r[0].strip().isdigit()]
    exp = {}
    for r in rows:
        exp[os.path.splitext(r[6])[0].lower()] = int(r[0])
        exp[os.path.splitext(r[7])[0].lower()] = int(r[0])
    return exp


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--from", dest="staging", default=DEFAULT_STAGING)
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()

    exp = expected_names()
    print("Expected names from the recording list:", len(exp))
    if not os.path.isdir(a.staging):
        print("Staging folder not found (treated as empty):", a.staging)
        os.makedirs(a.staging, exist_ok=True)

    found, unknown, ignored = {}, [], []
    for f in sorted(os.listdir(a.staging)):
        p = os.path.join(a.staging, f)
        if not os.path.isfile(p):
            continue
        stem, ext = os.path.splitext(f)
        if ext.lower() not in EXTS:
            ignored.append(f)
            continue
        key = stem.lower()
        if key not in exp:
            unknown.append(f)
            continue
        found.setdefault(key, []).append(f)

    chosen = {}
    duplicates = []
    for key, files in found.items():
        files.sort(key=lambda f: (EXTS.index(os.path.splitext(f)[1].lower()), f))
        chosen[key] = files[0]
        if len(files) > 1:
            duplicates.append((key, files))

    old = {}
    if os.path.exists(MANIFEST):
        try:
            old = json.load(open(MANIFEST, encoding="utf-8")).get("recordings", {})
        except Exception:
            old = {}

    new = {}
    copied, unchanged = [], []
    for key in sorted(chosen, key=lambda k: (exp[k], k)):
        src = os.path.join(a.staging, chosen[key])
        ext = os.path.splitext(chosen[key])[1].lower()
        dest_name = key + ext
        dest = os.path.join(AUDIO, dest_name)
        same = os.path.exists(dest) and open(dest, "rb").read() == open(src, "rb").read()
        if same:
            unchanged.append(dest_name)
        else:
            copied.append(dest_name)
            if not a.check:
                shutil.copyfile(src, dest)
        new[key] = dest_name

    removed = []
    for key, fname in old.items():
        if key not in new:
            removed.append(fname)
            if not a.check and os.path.exists(os.path.join(AUDIO, fname)):
                os.remove(os.path.join(AUDIO, fname))
    # a side re-saved in a different format leaves the old copy behind
    for key, fname in old.items():
        if key in new and fname != new[key] and os.path.exists(os.path.join(AUDIO, fname)):
            removed.append(fname)
            if not a.check:
                os.remove(os.path.join(AUDIO, fname))

    manifest = {
        "note": "Robin's recordings copied from the Drive folder 'Audio recordings'. Written by tools/pull-audio.py. Keys are file names without extension.",
        "recordings": new,
    }
    if not a.check:
        with open(MANIFEST, "w", encoding="utf-8") as fh:
            json.dump(manifest, fh, ensure_ascii=False, indent=2)
            fh.write("\n")

    missing = sorted([k for k in exp if k not in new], key=lambda k: (exp[k], k))
    print("Staging folder:", a.staging)
    print("Recordings matched:", len(new), "of", len(exp))
    print("  copied or updated:", copied or "none")
    print("  unchanged:", len(unchanged))
    print("  removed (gone from Drive or replaced):", removed or "none")
    print("Files ignored (not audio):", ignored or "none")
    print("Audio files with a name not on the list:", unknown or "none")
    print("Sides with more than one file:", duplicates or "none")
    print("Sides still waiting for Robin's recording:", len(missing))
    fronts = sum(1 for k in new if k.endswith("-front"))
    backs = sum(1 for k in new if k.endswith("-back"))
    print("Robin's recordings: fronts", fronts, "backs", backs)
    if a.check:
        print("(check only: nothing changed)")
    return 1 if unknown or duplicates else 0


if __name__ == "__main__":
    sys.exit(main())
