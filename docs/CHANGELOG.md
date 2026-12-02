# Changelog

## v1.2.8 — 2026-12-02

- Hover glow on everything you can tap (buttons, tabs, tiles) and labels that shrink to fit instead of being cut. See docs/releases/v1.2.8.md.

## v1.2.7 — 2026-11-30

- The Dreame logo ships inside the card and shows by default (`logo: none` shows the name as text), and a new, sharper H15 Pro Heat picture with a versioned address. See docs/releases/v1.2.7.md.

## v1.2.6 — 2026-11-30

- New `logo` option: a logo tile next to the title, with the device picture on the left under it and battery and connection on the right. Check boxes and lists follow the theme colours and Home Assistant's dark or light mode. See docs/releases/v1.2.6.md.

## v1.2.5 — 2026-11-29

- No more flashing when the card updates: it updates only what changed, so its buttons, icons and styles stay in place on every state change. No changes to options or entities.

## v1.2.4 — 2026-11-29

- The card keeps the theme's look: it now updates its content in place instead of rebuilding itself, so themes that style cards through card-mod (glass, borders, transparency) stay on after its first update. No changes to options or entities.

## v1.2.3 — 2026-11-28

- Faster on phones and the Raspberry Pi: the card no longer rebuilds itself every time any entity in Home Assistant changes, only when one of its own entities (or the language) changes, plus once every 30 seconds. Icons no longer flash and taps are not lost while other devices update.

## v1.2.2 — 2026-11-26

- The H15 Pro Heat photo now ships with the card (`dist/h15_pro_heat_app.png`) and is shown by default, so no separate image upload or `image` option is needed. `image: none` brings back the drawing; a custom `image` still wins. H14 keeps the drawing.
- If the bundled photo can't load (e.g. a manual install without it), the card falls back to the drawing once instead of retrying on every update.

## v1.2.0 — 2026-11-26

- New `height` option (also in the visual editor): fixed card size on every tab, content scrolls inside.
- Removed the "Mapping verified against the Dreamehome app" caption.
- README rewritten with real-installation screenshots and setup/entity reference.

## v1.1.0 — 2026-11-13

- H15 tabs, order and names now match the Dreamehome app (Mopping Mode · Washing and Drying Settings · Device Settings · Maintenance), with the app's Hebrew strings.
- Cleaning Record page and Firmware Upgrade row.
- Fix: schedule Start Time in seconds; voice volume levels 0/30/60.
- Gallery re-rendered for the new layout.

## v1.0.1 — 2026-11-12

- HACS page: the official Dreame logo is now stored in the repository (`docs/brand/dreame-logo.svg`) on a light tile, so it stays readable in both light and dark Home Assistant themes. No card code changes.

## v1.0.0 — 2026-11-12

- First stable release. Same tested card as v0.1.0-alpha.3, now published as a stable (non-prerelease) GitHub release so HACS tracks it by default.

## v0.1.0-alpha.3 — 2026-11-12

- Fix the card staying on "Loading device…" while Home Assistant state updates arrive during device discovery (#10).
- Compact official Dreame wordmark with text fallback (#7), transparent logo and verified UI gallery (#8), README gallery refresh (#9).

## Unreleased — HACS Custom Dashboard initial repository

- Package existing Dreame device Lovelace card as a standalone HACS Dashboard candidate.
- Add an English-first explanatory README with Hebrew quick start and an accurate, screenshot-informed UI specification; remove misleading illustrative SVGs.
- Keep integration brand icons exclusively in `custom_components/dreame_wet_dry_vacuum/brand/`; the standalone dashboard package ships no brand assets.
- Ship the existing model-aware visual editor and 3-tab user experience without changing supported integration entity mappings.
- Keep the dashboard JavaScript byte-for-byte identical to the development implementation.
- Run the existing JavaScript behavior tests from a standalone `dist/` layout.
- Do not tag or publish a release before integration compatibility and Home Assistant manual checks are complete.

- Keep the actual H15 card and standalone distribution identical; make small-screen panels scroll with the outer HA page rather than hiding settings behind a nested scroll limit.
- Verify that integration icon/logo assets are separate from the Lovelace card and are not shipped with the standalone HACS Dashboard.

- Publish the tested card and its documentation at the root of the dedicated HACS Dashboard repository. HACS Custom Repository installs from the default branch; no tagged stable release yet.

- Harden write-target ownership checks, stale async updates, device switching and H15 settings visibility; no new devices, sensors, API calls or cloud commands.
