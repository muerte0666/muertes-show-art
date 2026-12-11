import {ID, setting, artwork, canView} from "./art.js";

export class HoverArt {
  keyHeld = false;
  token = null;
  element = null;
  timer = null;
  sharedUntil = 0;

  clear(force = false) {
    if (!force && this.sharedUntil > Date.now()) return;
    clearTimeout(this.timer);
    this.element?.remove();
    this.element = null;
    this.token = null;
    this.sharedUntil = 0;
  }

  enter(token, hovered) {
    if (this.sharedUntil > Date.now()) return;
    if (!hovered) { if (this.token === token) this.clear(); return; }
    this.clear();
    if (!setting("userEnableModule") || !canView(token)) return;
    if (game.keybindings.bindings.get(`${ID}.hoverRequirement`)?.length && !this.keyHeld) return;
    if (canvas.activeLayer !== canvas.tokens) return;
    this.token = token;
    this.timer = setTimeout(() => {
      if (this.token === token && canvas.tokens?.hover === token && canView(token)) this.display(token);
    }, setting("userHoverDelay"));
  }

  display(token) {
    if (!setting("userEnableModule")) return;
    const src = artwork(token);
    if (!src) return;
    this.element?.remove();
    this.token = token;
    const box = document.createElement("div");
    box.className = "msa-hover";
    const video = /\.(mp4|webm|ogg|m4v)(?:[?#]|$)/i.test(src);
    const media = document.createElement(video ? "video" : "img");
    if (video) { media.autoplay = true; media.loop = true; media.muted = true; media.playsInline = true; }
    else media.alt = "Token artwork";
    media.addEventListener("error", () => { if (this.element === box) this.clear(true); }, {once: true});
    media.src = src;
    box.append(media);
    document.body.append(box);
    this.element = box;
    this.position();
  }

  position() {
    if (!this.element) return;
    const sidebar = document.getElementById("sidebar");
    const bounds = sidebar?.getBoundingClientRect();
    const right = bounds && !sidebar.classList.contains("collapsed") && bounds.width > 0
      ? Math.max(12, window.innerWidth - bounds.left + 12) : 12;
    const pos = setting("userImagePosition");
    Object.assign(this.element.style, {
      width: `${Math.min(window.innerWidth / setting("userImageSize"), Math.max(40, window.innerWidth - right - 24))}px`,
      left: "auto", right: "auto", top: "auto", bottom: "auto", transform: "none"
    });
    if (pos === "Centre") Object.assign(this.element.style, {left: `${(window.innerWidth - right) / 2}px`, top: "50%", transform: "translate(-50%, -50%)"});
    else {
      this.element.style[pos.includes("right") ? "right" : "left"] = pos.includes("right") ? `${right}px` : "12px";
      this.element.style[pos.includes("Bottom") ? "bottom" : "top"] = "12px";
    }
  }

  receive(message) {
    if (!message || message.sceneId !== canvas.scene?.id || !game.users.get(message.userId)?.isGM) return;
    const token = canvas.tokens?.get(message.tokenId);
    if (!token || !setting("userEnableModule")) return;
    // A GM's explicit handout shares art even when normal hover permissions would hide it.
    this.clear(true);
    this.display(token);
    this.sharedUntil = Date.now() + setting("showArtTimer");
    this.timer = setTimeout(() => this.clear(true), setting("showArtTimer"));
  }

  share() {
    const token = canvas.tokens?.hover;
    if (!game.user.isGM || !token?.actor) return;
    const message = {userId: game.user.id, sceneId: canvas.scene.id, tokenId: token.id};
    this.receive(message);
    game.socket.emit(`module.${ID}`, message);
  }
}
