import {ID} from "./art.js";
import {ShowArtHome} from "./home.js";

export function registerSettings(hover) {
  game.settings.registerMenu(ID, "home", {name: "Muerte's Show Art: Home / Splash", label: "Open Home", hint: "Usage, settings, controls, and release information.", icon: "fa-solid fa-images", type: ShowArtHome, restricted: false});
  const add = (key, name, hint, type, value, scope = "client", extra = {}) => game.settings.register(ID, key, {
    name, hint, type, default: value, scope, config: true, onChange: () => hover.clear(true), ...extra
  });
  add("permissionOnHover", "Required actor permission", "Permission required for hover art and local art shortcuts. GM sharing is an explicit handout.", Number, 0, "world", {choices: {0: "None", 1: "Limited", 2: "Observer", 3: "Owner"}});
  add("artType", "Art on hover", "Custom token artwork takes priority. Missing portraits fall back to token art.", String, "character", "world", {choices: {character: "Character / portrait art", token: "Token art", wildcard: "Token art if wildcard", linked: "Token art if unlinked"}});
  add("showArtTimer", "Show all users art duration", "Milliseconds to show a GM hover handout to enabled users on the same scene.", Number, 6000, "world", {range: {min: 1000, max: 15000, step: 200}});
  add("userEnableModule", "Enable hover art", "Per-user hover display, including GM hover handouts. Art shortcuts remain available.", Boolean, true);
  add("userImagePosition", "Position of image", "Screen position for hover art. Right-side positions allow space for the sidebar.", String, "Bottom left", "client", {choices: {"Bottom left": "Bottom left", "Bottom right": "Bottom right", "Top left": "Top left", "Top right": "Top right", Centre: "Centre"}});
  add("userImageSize", "Image to monitor width", "Image width is 1 / this value of your screen width. Smaller values produce larger art.", Number, 7, "client", {range: {min: 3, max: 20, step: 0.5}});
  add("userHoverDelay", "Mouse hover time requirement", "Milliseconds to hover before displaying art.", Number, 0, "client", {range: {min: 0, max: 5000, step: 100}});
  add("showSplashOnStartup", "Home/Splash: Show every startup", "Otherwise Home/Splash appears once per module version for the GM.", Boolean, false);
  game.settings.register(ID, "lastSplashVersion", {scope: "client", config: false, type: String, default: ""});
}
