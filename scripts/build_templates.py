#!/usr/bin/env python3
"""Generate templates/<lang>/*.md from docs/kit.json, the single source of truth.

Usage:
  python3 scripts/build_templates.py          # write the templates
  python3 scripts/build_templates.py --check  # fail if templates are out of date
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KIT = json.loads((ROOT / "docs" / "kit.json").read_text(encoding="utf-8"))

TEXT = {
    "en": {
        "rules": "# Rules for every bot",
        "rules_intro": "Add these rules to every bot in the team.",
        "approvals": "## Needs the owner's OK (default)",
        "does": "## Does", "never": "## Never", "routine": "## Routine",
        "no_routine": "None. Works on request.",
        "core": "Core bot.", "optional": "Optional bot.",
        "note": "Add the team's Goal and the shared rules (rules.md) to this profile.",
    },
    "es": {
        "rules": "# Reglas para todos los bots",
        "rules_intro": "Añade estas reglas a todos los bots del equipo.",
        "approvals": "## Necesita el OK del dueño (por defecto)",
        "does": "## Hace", "never": "## Nunca", "routine": "## Rutina",
        "no_routine": "Ninguna. Trabaja bajo petición.",
        "core": "Bot del núcleo.", "optional": "Bot opcional.",
        "note": "Añade a este perfil el Objetivo del equipo y las reglas comunes (rules.md).",
    },
}


def render_rules(lang):
    t = TEXT[lang]
    lines = [t["rules"], "", t["rules_intro"], ""]
    lines += [f"{i}. {rule}" for i, rule in enumerate(KIT["rules"][lang], 1)]
    lines += ["", t["approvals"], ""]
    lines += [f"- {a[lang]}" for a in KIT["approvals"]]
    return "\n".join(lines) + "\n"


def render_role(role, lang):
    t = TEXT[lang]
    lines = [f"# {role['name'][lang]}", "", f"_{t['core'] if role.get('core') else t['optional']}_ {role['job'][lang]}", "", t["does"], ""]
    lines += [f"- {d}" for d in role["does"][lang]]
    lines += ["", t["never"], ""]
    lines += [f"- {d}" for d in role["never"][lang]]
    lines += ["", t["routine"], "", role["routine"][lang] if role.get("routine") else t["no_routine"]]
    lines += ["", "---", f"_{t['note']}_"]
    return "\n".join(lines) + "\n"


def expected():
    files = {}
    for lang in ("en", "es"):
        files[ROOT / "templates" / lang / "rules.md"] = render_rules(lang)
        for role in KIT["roles"]:
            files[ROOT / "templates" / lang / f"{role['id']}.md"] = render_role(role, lang)
    return files


def main():
    files = expected()
    if "--check" in sys.argv:
        stale = [p for p, c in files.items() if not p.exists() or p.read_text(encoding="utf-8") != c]
        for p in stale:
            print(f"out of date: {p.relative_to(ROOT)}")
        sys.exit(1 if stale else 0)
    for path, content in files.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
    print(f"wrote {len(files)} files")


if __name__ == "__main__":
    main()
