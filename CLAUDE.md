# wafer-py

Anti-detection HTTP client for Python, built on wreq: TLS fingerprinting, challenge solving, cookies, retry, rate limiting.

## Commands

```bash
uv venv && uv pip install -e ".[dev]"
uv run ruff check wafer/ tests/          # --fix to repair
uv run pytest tests/ -x -q
uv run python -m wafer.browser.mousse    # mouse recorder / labeler
```

Run ruff and the full suite before every commit.

## Debugging and testing

- **Never blame IP blocks, rate limits or network bans.** If a site works in a normal browser it must work in wafer, and the bug is in wafer
- Test wafer with wafer, never with fetchaller. Test sites and their upkeep rules: `docs/site-list.md`
- Real sites get one request at a time, 5+ seconds apart; stop when blocked. Exception: triggering a challenge on purpose to verify a solver
- A solver works only if it was seen working on the real site. Mocks don't count, and a challenge that does not trigger is untested, not passed

## Conventions

- No `from __future__ import annotations`. Log via `logging.getLogger("wafer")`, never `print()`
- Browser fingerprints come from wreq's `Emulation` enum. An option wreq accepts can still do nothing, so verify it on the wire
- Every wreq client gets `proxies=` or `no_proxy=True` (`BaseSession._wreq_proxy_kwargs`), or it follows the OS proxy settings
- Before upgrading wreq, or when Chrome stable passes the version wafer presents, follow "Upgrading" in `docs/ref-wreq.md`
- Each WAF has a `docs/ref-*.md`: read it before changing its solver, and update it after. Read `docs/ref-tls-chain.md` before touching `wafer/_aia.py`, where checks that look redundant are not
- User docs are `docs/guide.md` (the website is built from it); `README.md` stays a short introduction. Mousse changes also update `wafer/browser/mousse/README.md`
- Never name the third-party projects the Reddit app recipe (`docs/ref-reddit.md`) was learned from

## Browser hardening

- Launch flags live only in `hardened_launch_config()` (plus two macOS extras in `_driver_preload.js`), per-page CDP commands only in `_page_hardening_commands` / `_child_target_commands`. Never re-inline a copy
- After touching either, update the tables in `docs/ref-headless.md` and run `WAFER_LIVE=1 uv run pytest tests/test_headless_leaks.py` (macOS)
- Patchright is capped because `_driver_preload.js` patches its internals. Before raising the cap, read "Patchright 1.64 and the version cap" in `docs/ref-headless.md`

## llms.txt

The guide for LLMs writing code that **uses** wafer. Update it when public API, parameters, response fields, errors, challenge types, profiles or solver features change. Only what a caller needs: types, defaults, lifecycle, concurrency, scoping, what raises when, silent gotchas. No history, dates, evidence, reasons, internals or contributor workflow. State each fact once.

## Scope

- Exactly two installs, `wafer-py` and `wafer-py[browser]`. Never add another extra. Core dependencies stay `wreq` and `cryptography`
- Don't build proxy rotation or pooling, HTML parsing, a CLI, batch or parallel helpers, or adaptive concurrency

## Releasing

The version comes from the git tag, never from a file. Add the `CHANGELOG.md` entry, then `git tag vX.Y.Z && git push origin vX.Y.Z`; `publish.yml` does the rest. Always the next sequential version, and no release for documentation-only changes.
