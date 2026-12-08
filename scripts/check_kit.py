#!/usr/bin/env python3
"""Sanity checks for docs/kit.json, run in CI before publishing.

Feature map (what the configurator relies on):
  rules      shared rules, same count in every language
  approvals  actions that need the owner's OK, each with en and es text
  roles      bots; exactly one required core bot (the coordinator)
  presets    business examples: goal in every language, roles that exist,
             always including the coordinator
  page       docs/ loads nothing from other sites (fonts are self-hosted),
             so "nothing is sent anywhere" stays true; every UI string exists
             in both languages

Usage: python3 scripts/check_kit.py   (exit 1 on any problem)
"""
import json
import re
import sys
from pathlib import Path

LANGS = ("en", "es")
DOCS = Path(__file__).resolve().parent.parent / "docs"
KIT = json.loads((DOCS / "kit.json").read_text(encoding="utf-8"))
problems = []


def need(cond, msg):
    if not cond:
        problems.append(msg)


need(len({len(KIT["rules"][lang]) for lang in LANGS}) == 1, "rules: different count per language")

approval_ids = [a["id"] for a in KIT["approvals"]]
need(len(approval_ids) == len(set(approval_ids)), "approvals: duplicate id")
for a in KIT["approvals"]:
    need(all(a.get(lang) for lang in LANGS), f"approval {a['id']}: missing text")

role_ids = [r["id"] for r in KIT["roles"]]
need(len(role_ids) == len(set(role_ids)), "roles: duplicate id")
required = [r["id"] for r in KIT["roles"] if r.get("required")]
need(required == ["coordinator"], f"roles: required bots should be only the coordinator, got {required}")
for r in KIT["roles"]:
    for field in ("name", "job", "does", "never"):
        need(all(r[field].get(lang) for lang in LANGS), f"role {r['id']}: missing {field}")

preset_ids = [p["id"] for p in KIT.get("presets", [])]
need(len(preset_ids) == len(set(preset_ids)), "presets: duplicate id")
for p in KIT.get("presets", []):
    for field in ("name", "goal"):
        need(all(p[field].get(lang) for lang in LANGS), f"preset {p['id']}: missing {field}")
    unknown = [r for r in p["roles"] if r not in role_ids]
    need(not unknown, f"preset {p['id']}: unknown roles {unknown}")
    need("coordinator" in p["roles"], f"preset {p['id']}: no coordinator")
    need(len(p["roles"]) == len(set(p["roles"])), f"preset {p['id']}: duplicate roles")

# The page itself: no third-party loads (links the user clicks are fine).
for f in ("index.html", "style.css", "app.js"):
    text = (DOCS / f).read_text(encoding="utf-8")
    loads = re.findall(r'(?:<script[^>]+src|<link[^>]+href|url\()\s*=?\s*["\']?(https?://[^"\')\s]+)', text)
    loads += re.findall(r'fetch\(\s*["\'](https?://[^"\']+)', text)
    need(not loads, f"{f}: loads from other sites {loads}")
for font in re.findall(r'url\("(fonts/[^"]+)"\)', (DOCS / "style.css").read_text(encoding="utf-8")):
    need((DOCS / font).is_file(), f"style.css: missing {font}")

app = (DOCS / "app.js").read_text(encoding="utf-8")
ui = re.search(r"const UI = \{(.*?)\n\};", app, re.S).group(1)
keys = {lang: set(re.findall(r"^    (\w+):", block, re.M))
        for lang, block in re.findall(r"^  (\w+): \{(.*?)^  \}", ui, re.M | re.S)}
need(set(keys) == set(LANGS), f"app.js UI: languages {sorted(keys)}")
if set(keys) == set(LANGS):
    need(keys["en"] == keys["es"], f"app.js UI: strings only in one language {sorted(keys['en'] ^ keys['es'])}")

for msg in problems:
    print("ERROR", msg)
print(f"kit.json: {len(role_ids)} roles, {len(approval_ids)} approvals, {len(preset_ids)} presets; "
      f"UI strings: {len(keys.get('en', ()))} per language; {len(problems)} problems")
sys.exit(1 if problems else 0)
