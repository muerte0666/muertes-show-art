import {ID, showArt, registerKeys} from "./art.js";
import {HoverArt} from "./hover.js";
import {registerSettings} from "./settings.js";
import {ShowArtHome, maybeShowHome} from "./home.js";
import {tokenConfig} from "./token-config.js";

const hover = new HoverArt();
Hooks.once("init", () => { registerSettings(hover); registerKeys(hover); });
Hooks.once("ready", () => {
  game.msa = {openHome: () => new ShowArtHome().render({force: true}), showArt, hover};
  // Foundry names the sender. The user id inside the message could be anyone's.
  game.socket.on(`module.${ID}`, (message, senderId) => hover.receive({...message, userId: senderId}));
  void maybeShowHome();
  window.addEventListener("resize", () => hover.position());
  window.addEventListener("blur", () => { hover.keyHeld = false; hover.clear(); });
  document.addEventListener("pointerdown", () => hover.clear());
});
Hooks.on("hoverToken", (token, hovered) => hover.enter(token, hovered));
Hooks.on("canvasTearDown", () => hover.clear(true));
Hooks.on("collapseSidebar", () => hover.position());
// preUpdateToken only runs for the user who makes the change, updateToken runs for everybody.
Hooks.on("updateToken", token => { if (token.id === hover.token?.id) hover.clear(); });
Hooks.on("deleteToken", token => { if (token.id === hover.token?.id) hover.clear(true); });
// Damage and conditions also land here. Only the picture and the permissions matter for the art.
Hooks.on("updateActor", (actor, changes) => {
  if (actor.id === hover.token?.actor?.id && ("img" in changes || "ownership" in changes)) hover.clear();
});
Hooks.on("closeActorSheet", () => hover.clear());
Hooks.on("closeSettingsConfig", () => hover.clear());
Hooks.on("renderTokenConfig", tokenConfig);
Hooks.on("renderTokenApplication", tokenConfig);
