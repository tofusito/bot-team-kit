#!/usr/bin/env python3
"""Sanity checks for docs/kit.json, run in CI before publishing.

Feature map (what the configurator relies on):
  rules      shared rules, same count in every language
  approvals  actions that need the owner's OK, each with en and es text
  roles      bots; exactly one required core bot (the coordinator)
  presets    business examples: goal in every language, roles that exist,
             always including the coordinator

Usage: python3 scripts/check_kit.py   (exit 1 on any problem)
"""
import json
import sys
from pathlib import Path

LANGS = ("en", "es")
KIT = json.loads((Path(__file__).resolve().parent.parent / "docs" / "kit.json").read_text(encoding="utf-8"))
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

for msg in problems:
    print("ERROR", msg)
print(f"kit.json: {len(role_ids)} roles, {len(approval_ids)} approvals, {len(preset_ids)} presets, {len(problems)} problems")
sys.exit(1 if problems else 0)
