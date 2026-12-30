# Muerte's Show Art

**Current release 14.1.0** · [Module profile](https://www.muertesrpg.com/foundry/modules/muertes-show-art)

Open token and portrait art, show hover previews, and share artwork with your players. Requires Foundry VTT v14.

## Install and update

In Foundry Setup, open **Add-on Modules → Install Module** and paste this public manifest URL.

```text
https://raw.githubusercontent.com/muerte0666/muertes-show-art/main/manifest.json
```

Enable the module under **Manage Modules**. Use Foundry's package update control for manifest installs. For a manual install, get the [release ZIP](https://github.com/muerte0666/muertes-show-art/releases/download/v14.1.0/muertes-show-art-14.1.0.zip).

## Controls

Point at a token and press a shortcut. With no token under the mouse, players see their target, or their selected token without one; the GM sees the selected tokens, or the targets without any. Point at one of several selected or targeted tokens to use the whole group. Duplicate tokens and duplicate image sources are collapsed.

| Action | Default | Access |
| --- | --- | --- |
| Open token art | Shift+I | All users |
| Open portrait art | Shift+O | All users |
| Share token popouts | Shift+K | GM |
| Share portrait popouts | Shift+L | GM |
| Hold to show hover art | Unassigned | All users |
| Share timed hover art | Unassigned | GM |

Remap all six in Settings → Configure Controls → Muerte's Show Art. An unassigned hover requirement means automatic hover; an assigned requirement must be held over the token.

## Settings retained from Image Hover

| Setting | Scope | Default / choices |
| --- | --- | --- |
| Required actor permission | World | None; Limited, Observer, Owner |
| Art on hover | World | Portrait; token, token if wildcard, token if unlinked |
| Show all users art duration | World | 6000 ms; 1000–15000, step 200 |
| Enable hover art | Client | Enabled |
| Position of image | Client | Bottom left; bottom right, top left, top right, centre |
| Image to monitor width | Client | 7; 3–20, step 0.5; width = screen width / value |
| Mouse hover time requirement | Client | 0 ms; 0–5000, step 100 |
| Home/Splash every startup | Client | Off; GM sees Home once per release |

Settings → Muerte's Show Art → Open Home opens the guide, current controls/settings, and Muerte links. Token Configuration → Appearance adds Hide token artwork and Custom hover artwork with an image/video picker. Existing `image-hover` token flags are read as a fallback; edits save in the new module namespace. World/client settings and keybindings from the old modules are not automatically migrated.

Portrait/token shortcuts retain their explicit image choice; custom artwork affects hover only. Local viewing checks actor permission, token visibility, hide-art flags, and PF2e detection filters. Explicit GM timed handouts bypass local permission/hide filters, as in the sample, but honor the user's hover enable preference and scene. Popout sharing uses Foundry's native ImagePopout sharing. Hover art uses fixed screen placement, fits tall media, avoids the sidebar, and supports images and muted looping videos.

## Developer API

`game.msa.openHome()`; `game.msa.showArt("token")`; `game.msa.showArt("portrait", true)` (GM sharing); `game.msa.hover.share()` (hovered token, GM).

## Validation

Run `node tools/verify.mjs` and `./tools/package-release.ps1 -Version 14.1.0` from the project root. Automated tests cover settings/control inventory, permissions, art selection, duplicate popouts, hover cancellation, and scene-scoped sharing. Live Foundry multiplayer/UI validation remains necessary; see `notes/RELEASE-14.1.0.md`.

[Changelog](CHANGELOG.md)
