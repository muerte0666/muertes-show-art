# Changelog

## 14.1.1

Thanks to Umek for contributing this change.

- Use the token under the mouse first for the four art shortcuts, even when other tokens are selected or targeted. Point at one of several selected or targeted tokens to open the whole group.
- Without a token under the mouse, show players their target before their own selected token, and show the GM the selected tokens before targets. Selected and targeted tokens no longer open together.

## 14.1.0

Thanks to Umek for reviewing Show Art and contributing fixes and test coverage.

- Keep the actor name of a disguised creature out of artwork titles that players see. Shared artwork uses the token name, or "Artwork" when PF2e hides the name.
- Close hover art for players when the GM hides, moves, or changes the token.
- Keep GM hover handouts open for their full duration when the creature takes damage, the window loses focus, or settings close.
- Keep hover art open when a creature takes damage or gains a condition. Close it when the picture or permissions change.
- Show token art on hover for creatures that still have the default portrait of the game system.
- Open the controls window from **Configure Controls** on Home.
- Accept GM hover handouts only when Foundry confirms that a GM sent them.
- Stop recalculating the hover art position while the map moves.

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


