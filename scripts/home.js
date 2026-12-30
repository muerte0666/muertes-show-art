import {ID, setting} from "./art.js";
const {ApplicationV2, HandlebarsApplicationMixin} = foundry.applications.api;

export class ShowArtHome extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "msa-home", classes: ["msa", "msa-home", "msa-splash-app"], tag: "section",
    position: {width: 860, height: "auto"}, window: {title: "Muerte's Show Art v14.1.1", resizable: true}
  };
  static PARTS = {main: {template: `modules/${ID}/templates/home.hbs`}};
  async _prepareContext() {
    const keys = ["tokenArt", "portraitArt", "shareTokenArt", "sharePortraitArt", "hoverRequirement", "shareHover"];
    return {version: game.modules.get(ID).version, enabled: setting("userEnableModule"), position: setting("userImagePosition"),
      size: setting("userImageSize"), delay: setting("userHoverDelay"),
      bindings: keys.map(key => ({name: game.keybindings.actions.get(`${ID}.${key}`)?.name ?? key,
        value: (game.keybindings.bindings.get(`${ID}.${key}`) ?? []).map(b => [...(b.modifiers ?? []), b.key.replace(/^Key/, "")].join("+")).join(", ") || "Unassigned"}))};
  }
  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelector('[data-action="open-settings"]')?.addEventListener("click", () => game.settings.sheet.render({force: true}));
    this.element.querySelector('[data-action="open-controls"]')?.addEventListener("click", () => {
      new foundry.applications.sidebar.apps.ControlsConfig().render({force: true});
      ui.notifications.info("Select Muerte's Show Art to remap all six actions.");
    });
    this.element.querySelector('[data-action="close-splash"]')?.addEventListener("click", () => this.close());
  }
}

export async function maybeShowHome() {
  if (!game.user.isGM) return;
  const version = game.modules.get(ID).version;
  if (!setting("showSplashOnStartup") && setting("lastSplashVersion") === version) return;
  await new ShowArtHome().render({force: true});
  await game.settings.set(ID, "lastSplashVersion", version);
}


