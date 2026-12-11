# Changelog

## 14.0.4 — 2026-12-11

- Corrected historical changelog version labels and character encoding.

## 14.0.3 — 2026-12-11

- Published as a free module through Muerte’s Modules and GitHub.
- Added a stable public installation manifest and versioned release download for Foundry updates.
- Updated installation instructions for the public release.

## 14.0.2 — 2026-11-01

- Removed the $10 Discount pill and referral link from Home/Splash.
- Recorded the next-pass runtime, UI, validation and packaging review.
## 14.0.1 — 2026-10-06

- Fixed inactive Image Hover flag-scope errors that prevented both art shortcuts and hover previews.
- Read legacy token flags directly without requiring Image Hover to be installed or enabled.
- Added regression coverage that rejects inactive getFlag scopes and checks legacy artwork/hide flags plus explicit false overrides.
## 14.0.0 — 2026-10-06

- Combined Show Token Art and Image Hover features under `muertes-show-art`.
- Retained four editable art shortcuts, two editable hover controls, all hover settings and per-token overrides.
- Added Muerte Home/Splash, current binding display, author links, and release layout.
- Replaced sample implementation with focused v14 modules; fixed hover race/cleanup, missing actors, sidebar sizing, media failure cleanup, and scene-scoped handouts.
- Preserved legacy Image Hover token flags through read fallback and included upstream license notices.


