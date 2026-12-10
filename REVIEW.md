# Code Review Guidelines

Short, repo-specific review checklist for `tofusito/bot-team-kit`. Focus on zero-external-load guarantees, `kit.json` single-source-of-truth parity, and bilingual integrity rather than style nits.

## Always block on

- **Third-party network loads in `docs/`:** any external script, stylesheet, font, `fetch()`, worker, or remote ES module import in `docs/index.html`, `docs/style.css`, or any `docs/**/*.js` (including `docs/vendor/`). Everything must stay self-hosted so "nothing is sent anywhere" remains true.
- **Source-of-truth drift:** editing `templates/en/*.md` or `templates/es/*.md` by hand instead of updating `docs/kit.json` and regenerating with `python3 scripts/build_templates.py`.
- **Schema or bilingual regressions (`docs/kit.json`, `docs/avatars.json`, `docs/app.js`):** missing `en`/`es` strings or UI keys, mismatched rule counts across languages, duplicate IDs or avatar colors, unknown avatar shapes, or changing required roles away from `coordinator` only.
- **Privacy or DOM safety issues:** leaking internal hostnames, IPs, emails, personal paths, or private bot names, or rendering user-entered input via raw `innerHTML`.
- **Failing CI checks:** `python3 scripts/build_templates.py --check` and `python3 scripts/check_kit.py`.

## Repo-specific checks

- `docs/vendor/open-bot-avatar/` remains unmodified upstream MIT code; custom avatar shapes belong in `docs/avatars.json` (`version: 1`, `id` matching key, `body.path`, and `eyes`).
- Self-hosted font files referenced in `docs/style.css` exist under `docs/fonts/`.
- Generated `team.md` remains clean plain Markdown and preserves core guardrails (drafts by default; human OK before publishing, sending, spending, or deleting).

## Ignore / do not flag

- Code style inside the vendored `docs/vendor/open-bot-avatar/` directory.
- Minor copy preferences, CSS spacing nits, or suggestions to introduce a JS bundler or framework.
- Pre-existing issues outside the PR diff.
