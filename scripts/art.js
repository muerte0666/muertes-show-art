export const ID = "muertes-show-art";
export const setting = key => game.settings.get(ID, key);

export function flag(token, key) {
  // getFlag validates active module scopes. Read persisted legacy data directly
  // so the original module can be disabled or uninstalled.
  return token.document.getFlag(ID, key) ?? token.document.flags?.["image-hover"]?.[key];
}

export function canView(token) {
  if (!token?.actor || flag(token, "hideArt")) return false;
  if (game.user.isGM) return true;
  return token.isVisible !== false && !token.document.hidden && !token.detectionFilter
    && token.actor.testUserPermission(game.user, Number(setting("permissionOnHover")));
}

// The system has default icons of its own, such as default-icons/npc.svg in pf2e.
function isDefaultIcon(actor) {
  return actor.img === "icons/svg/mystery-man.svg" || actor.img === actor.constructor.getDefaultArtwork?.(actor._source)?.img;
}

export function artwork(token, type = "hover") {
  const portrait = token.actor?.img;
  const texture = token.document.texture?.src;
  if (type === "token") return texture;
  if (type === "portrait") return portrait || texture;
  const override = flag(token, "specificArt");
  if (override && override !== "path/image.png") return override;
  const mode = setting("artType");
  if (mode === "token" || (mode === "wildcard" && token.actor?.prototypeToken?.randomImg)
    || (mode === "linked" && !token.document.actorLink)
    || !portrait || isDefaultIcon(token.actor)) return texture;
  return portrait;
}

// The title players may see. The actor's name can differ from the token's and give a disguise away.
export function publicTitle(token) {
  const hides = game.settings.settings.has("pf2e.metagame_tokenSetsNameVisibility")
    && game.settings.get("pf2e", "metagame_tokenSetsNameVisibility");
  return hides && !token.document.playersCanSeeName ? "Artwork" : token.name || "Artwork";
}

// One's own token is selected nearly all the time and targets stay from the last attack, so neither may
// push aside what the user points at. Players mean their target, the GM means the selected token.
export function chosenTokens() {
  const selected = [...(canvas.tokens?.controlled ?? [])];
  const targets = [...(game.user.targets ?? [])];
  const hovered = canvas.tokens?.hover;
  if (hovered) return [selected, targets].find(group => group.length > 1 && group.includes(hovered)) ?? [hovered];
  const [first, second] = game.user.isGM ? [selected, targets] : [targets, selected];
  return first.length ? first : second;
}

export async function showArt(type, share = false) {
  if (share && !game.user.isGM) return false;
  const seen = new Set();
  for (const token of chosenTokens()) {
    if (!canView(token)) continue;
    const src = artwork(token, type);
    if (!src || seen.has(src)) continue;
    seen.add(src);
    const title = game.user.isGM && !share ? (type === "portrait" ? token.actor?.name : token.name) : publicTitle(token);
    const popout = new foundry.applications.apps.ImagePopout({src, shareable: game.user.isGM && title === publicTitle(token), window: {title: title || "Artwork"}});
    await popout.render({force: true});
    if (share) popout.shareImage();
  }
  return seen.size > 0;
}

export function registerKeys(hover) {
  for (const [key, name, letter, type, share] of [
    ["tokenArt", "Open token art", "KeyI", "token", false],
    ["portraitArt", "Open portrait art", "KeyO", "portrait", false],
    ["shareTokenArt", "Show token art to everyone (GM)", "KeyK", "token", true],
    ["sharePortraitArt", "Show portrait art to everyone (GM)", "KeyL", "portrait", true]
  ]) game.keybindings.register(ID, key, {
    name, hint: "Uses the token under the mouse. Otherwise players see their target and the GM the selected tokens. Remap in Configure Controls.",
    editable: [{key: letter, modifiers: ["Shift"]}], restricted: share,
    onDown: () => { void showArt(type, share); return true; }
  });
  game.keybindings.register(ID, "hoverRequirement", {
    name: "Hold to show hover art", hint: "Leave unassigned for automatic hover art. When assigned, hold this key over a token.",
    editable: [], onDown: () => { hover.keyHeld = true; hover.enter(canvas.tokens?.hover, true); return true; },
    onUp: () => { hover.keyHeld = false; hover.clear(); return true; }
  });
  game.keybindings.register(ID, "shareHover", {
    name: "Show hover art to everyone (GM)", hint: "Shows art to enabled clients on this scene for the configured duration.",
    restricted: true, editable: [], onDown: () => { hover.share(); return true; }
  });
}
