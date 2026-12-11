import {ID, flag} from "./art.js";

export function tokenConfig(app, html) {
  if (!game.user.isGM) return;
  const root = html instanceof HTMLElement ? html : html?.[0];
  const token = app.document ?? app.token;
  if (!root || !token || root.querySelector(".msa-token-settings")) return;
  const target = root.querySelector('[data-tab="appearance"].tab, div[data-tab="appearance"]');
  if (!target) return;
  const section = document.createElement("fieldset");
  section.className = "msa-token-settings";
  section.innerHTML = `<legend>Muerte's Show Art</legend>
    <div class="form-group"><label>Hide token artwork</label><input type="checkbox" name="flags.${ID}.hideArt"><p class="hint">Hide automatic hover art and local shortcuts. Explicit GM sharing can still reveal hover art.</p></div>
    <div class="form-group"><label>Custom hover artwork</label><div class="form-fields"><input type="text" name="flags.${ID}.specificArt" placeholder="Path to image or video"><button type="button" class="msa-picker" aria-label="Browse artwork"><i class="fa-solid fa-file-import"></i></button></div><p class="hint">Overrides the hover art source for this token. Leave blank to use the world art setting.</p></div>`;
  const wrapped = {document: token};
  section.querySelector('input[type="checkbox"]').checked = Boolean(flag(wrapped, "hideArt"));
  const input = section.querySelector('input[type="text"]');
  input.value = flag(wrapped, "specificArt") || "";
  section.querySelector("button").addEventListener("click", () => new foundry.applications.apps.FilePicker.implementation({
    type: "imagevideo", current: input.value, callback: path => { input.value = path; input.dispatchEvent(new Event("change", {bubbles: true})); }
  }).render({force: true}));
  target.append(section);
}
