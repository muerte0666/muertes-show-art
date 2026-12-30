import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
const ID = 'muertes-show-art';
const settings = {}, hooks = {}, shared = [], opened = [], emitted = [];
let hideNames = true, onSocket;
const gm = { id: 'gm', isGM: true }, ann = { id: 'ann', isGM: false };
const users = [gm, ann]; users.get = id => users.find(u => u.id === id);
const defaults = { showSplashOnStartup: false, lastSplashVersion: 'test', permissionOnHover: 0, artType: 'character', showArtTimer: 60, userEnableModule: true, userImagePosition: 'Bottom left', userImageSize: 7, userHoverDelay: 0 };
globalThis.game = { user: gm, users, settings: { get: (m, k) => m === 'pf2e' ? hideNames : settings[k] ?? defaults[k], settings: new Map([['pf2e.metagame_tokenSetsNameVisibility', {}]]) },
  keybindings: { bindings: new Map(), register() {} }, socket: { on: (_, f) => { onSocket = f; }, emit: (_, m) => emitted.push(m) }, modules: new Map([[ID, { version: 'test' }]]) };
const onWindow = {};
globalThis.window = { innerWidth: 1000, addEventListener: (k, f) => { onWindow[k] = f; } };
globalThis.document = { getElementById: () => null, addEventListener() {}, body: { append() {} },
  createElement: () => ({ style: {}, append() {}, remove() { this.gone = true; }, addEventListener() {} }) };
globalThis.Hooks = { on: (k, f) => { (hooks[k] ??= []).push(f); }, once: (k, f) => { (hooks[k] ??= []).push(f); } };
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: c => c }, apps: { ImagePopout: class {
  constructor(o) { this.o = o; opened.push(o.window.title); } async render() {} shareImage(o = {}) { shared.push({ src: this.o.src, title: o.title ?? this.o.window.title }); } } } } };
const layer = { controlled: [], hover: null, get: id => layer.all.find(t => t.id === id), all: [] };
globalThis.canvas = { tokens: layer, activeLayer: layer, scene: { id: 's' } };
const { showArt, canView, artwork } = await import('../scripts/art.js');
const { HoverArt } = await import('../scripts/hover.js');
await import('../scripts/main.js');
for (const f of hooks.ready) f();
const hover = game.msa.hover;
const token = (o = {}) => { const d = { id: 't', hidden: false, playersCanSeeName: false, texture: { src: 'token.png' }, flags: {}, getFlag: (_, k) => o.flags?.[k], ...o.doc };
  const t = { id: 't', name: 'Hooded Stranger', isVisible: true, actor: { id: 'a', name: 'Vampire Lord', img: 'art.png', testUserPermission: () => true }, document: d, ...o }; layer.all = [t]; layer.controlled = [t]; layer.hover = t; return t; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const run = (k, ...a) => (hooks[k] ?? []).forEach(f => f(...a));
beforeEach(() => { game.user = gm; hideNames = true; for (const a of [shared, opened, emitted]) a.length = 0; for (const k of Object.keys(settings)) delete settings[k]; hover.clear(true); for (const u of users) u.targets = new Set(); layer.controlled = []; layer.hover = null; });

test('sharing art does not reveal a hidden name', async () => { token(); for (const t of ['portrait', 'token']) await showArt(t, true); assert.deepEqual(shared.map(s => s.title), ['Artwork', 'Artwork']); });
test('sharing never reveals the name of the actor behind the token', async () => { token({ doc: { playersCanSeeName: true } }); await showArt('portrait', true); assert.equal(shared[0].title, 'Hooded Stranger'); });
test('names are shared when pf2e shows them to everybody', async () => { hideNames = false; token(); await showArt('portrait', true); assert.equal(shared[0].title, 'Hooded Stranger'); });
test('a player who opens art does not see a hidden name', async () => { game.user = ann; token(); await showArt('portrait'); assert.deepEqual(opened, ['Artwork']); });
test('the GM still sees the actor name', async () => { token(); await showArt('portrait'); assert.deepEqual(opened, ['Vampire Lord']); });
test('players cannot share', async () => { game.user = ann; token(); assert.equal(await showArt('portrait', true), false); assert.equal(shared.length, 0); });
test('hidden tokens and hidden art stay closed to players', () => { game.user = ann; assert.equal(canView(token({ doc: { hidden: true } })), false); assert.equal(canView(token({ flags: { hideArt: true } })), false); assert.equal(canView(token()), true); });

test('art disappears for a player when the GM hides or moves the token', async () => {
  game.user = ann; const t = token(); run('hoverToken', t, true); await wait(5);
  const box = document.createElement; let last; document.createElement = tag => { const e = box(); if (tag === 'div') last = e; return e; };
  run('hoverToken', t, false); run('hoverToken', t, true); await wait(5); assert.ok(last && !last.gone);
  run('updateToken', t.document, { hidden: true }); document.createElement = box; assert.ok(last.gone);
});
test('a shared picture stays for the set time even if the token moves', async () => {
  const h = new HoverArt(); const t = token(); h.receive({ userId: 'gm', sceneId: 's', tokenId: 't' }); h.clear(); assert.ok(h.element);
  await wait(80); assert.equal(h.element, null);
});
test('only a GM can hand out art', () => { const h = new HoverArt(); token(); h.receive({ userId: 'ann', sceneId: 's', tokenId: 't' }); assert.equal(h.element, null); });

// Several tokens on one scene: what is selected, targeted and under the mouse can differ.
const creature = (id, o = {}) => { const { doc, actor, ...rest } = o; const d = { id, hidden: false, playersCanSeeName: true, actorLink: true, texture: { src: `${id}-token.png` }, flags: {}, getFlag: (_, k) => rest.flags?.[k], ...doc };
  return { id, name: id, isVisible: true, actor: { id: `actor-${id}`, name: id, img: `${id}.png`, testUserPermission: () => true, ...actor }, document: d, ...rest }; };
const scene = ({ selected = [], targets = [], hover = null }) => { layer.all = [...new Set([...selected, ...targets, hover].filter(Boolean))]; layer.controlled = selected; layer.hover = hover; game.user.targets = new Set(targets); };
const shown = async (type = 'portrait', share = false) => { await showArt(type, share); return [...opened]; };
const hovering = async t => { hover.clear(true); scene({ hover: t }); run('hoverToken', t, true); await wait(5); return hover; };

test('with nothing else, the selected token is shown', async () => { game.user = ann; scene({ selected: [creature('hero')] }); assert.deepEqual(await shown(), ['hero']); });
test('the hovered token is shown when nothing is selected or targeted', async () => { game.user = ann; scene({ hover: creature('goblin') }); assert.deepEqual(await shown(), ['goblin']); });
test('several selected tokens open one window each, and the same picture only once', async () => {
  scene({ selected: [creature('a'), creature('b'), creature('c', { actor: { img: 'a.png' } })] }); assert.deepEqual(await shown(), ['a', 'b']); });
test('nothing happens without a token', async () => { scene({}); assert.equal(await showArt('portrait'), false); assert.equal(opened.length, 0); });
test('a token without an actor is skipped', async () => { scene({ hover: { ...creature('x'), actor: null } }); assert.equal(await showArt('portrait'), false); });
test('the art settings choose portrait or token art', () => {
  const t = creature('g'), loose = creature('l', { doc: { actorLink: false } }), wild = creature('w', { actor: { prototypeToken: { randomImg: true } } });
  assert.equal(artwork(t), 'g.png');
  settings.artType = 'token'; assert.equal(artwork(t), 'g-token.png');
  settings.artType = 'linked'; assert.deepEqual([artwork(t), artwork(loose)], ['g.png', 'l-token.png']);
  settings.artType = 'wildcard'; assert.deepEqual([artwork(t), artwork(wild)], ['g.png', 'w-token.png']);
});
test('custom art counts for hover only, and old Image Hover flags still work', () => {
  const own = creature('o', { flags: { specificArt: 'own.png' } }), old = creature('i', { doc: { flags: { 'image-hover': { specificArt: 'old.png' } } } });
  assert.deepEqual([artwork(own), artwork(own, 'portrait'), artwork(own, 'token'), artwork(old)], ['own.png', 'o.png', 'o-token.png', 'old.png']);
});
test('the permission setting is asked for the player, not for the GM', () => {
  settings.permissionOnHover = 2; const t = creature('g', { actor: { testUserPermission: (u, level) => level < 2 } });
  assert.equal(canView(t), true); game.user = ann; assert.equal(canView(t), false);
});
test('leaving the token before the delay ends shows nothing', async () => {
  settings.userHoverDelay = 20; const h = new HoverArt(), t = creature('g'); scene({ hover: t }); h.enter(t, true); h.enter(t, false); await wait(40); assert.equal(h.element, null); });
test('a GM handout for another scene is ignored', () => { const h = new HoverArt(); scene({ hover: creature('g') }); h.receive({ userId: 'gm', sceneId: 'other', tokenId: 'g' }); assert.equal(h.element, null); });
test('a GM handout reaches players, and only from the GM', () => {
  const h = new HoverArt(); scene({ hover: creature('g') }); h.share(); assert.deepEqual(emitted, [{ userId: 'gm', sceneId: 's', tokenId: 'g' }]); h.clear(true);
  game.user = ann; h.share(); assert.equal(emitted.length, 1);
});
test('users who switched hover art off get no handout', () => { settings.userEnableModule = false; const h = new HoverArt(); scene({ hover: creature('g') }); h.receive({ userId: 'gm', sceneId: 's', tokenId: 'g' }); assert.equal(h.element, null); });

test('a player who points at an NPC sees the NPC, not the own selected character', async () => { game.user = ann; scene({ selected: [creature('hero')], hover: creature('goblin') }); assert.deepEqual(await shown(), ['goblin']); });
test('a player who targeted an NPC sees the NPC, not the own selected character', async () => { game.user = ann; scene({ selected: [creature('hero')], targets: [creature('goblin')] }); assert.deepEqual(await shown(), ['goblin']); });
test('the GM shares the NPC under the mouse while a character is selected', async () => { scene({ selected: [creature('hero')], hover: creature('goblin') }); await shown('portrait', true); assert.deepEqual(shared.map(s => s.src), ['goblin.png']); });
test('the GM shares the selected NPC, not the character it still targets', async () => { scene({ selected: [creature('goblin')], targets: [creature('hero')] }); await shown('portrait', true); assert.deepEqual(shared.map(s => s.src), ['goblin.png']); });
test('pointing at one of several selected or targeted tokens shows the whole group', async () => {
  const [a, b, hero] = ['a', 'b', 'hero'].map(id => creature(id)); scene({ selected: [a, b], hover: b }); assert.deepEqual(await shown(), ['a', 'b']);
  opened.length = 0; game.user = ann; scene({ selected: [hero], targets: [a, b], hover: a }); assert.deepEqual(await shown(), ['a', 'b']); });
test('hidden art under the mouse does not fall back to the selected character', async () => { game.user = ann; scene({ selected: [creature('hero')], hover: creature('goblin', { flags: { hideArt: true } }) }); assert.deepEqual(await shown(), []); });

const handout = t => { scene({ hover: t }); hover.receive({ userId: 'gm', sceneId: 's', tokenId: t.id }); assert.ok(hover.element); };
test('a handout stays when the creature takes damage, the window loses focus or settings are closed', () => {
  const t = creature('g'); handout(t);
  run('updateActor', t.actor, { system: {} }); assert.ok(hover.element, 'actor update');
  onWindow.blur(); assert.ok(hover.element, 'window left'); run('closeSettingsConfig'); assert.ok(hover.element, 'settings closed');
});
test('a handout ends when the scene is left', () => { handout(creature('g')); run('canvasTearDown'); assert.equal(hover.element, null); });

test('hover art stays when a creature changes in ways that do not touch its art', async () => {
  const t = creature('g'), h = await hovering(t); assert.ok(h.element); run('updateActor', t.actor, { system: { attributes: { hp: { value: 3 } } } }); assert.ok(h.element); });
test('hover art closes when the picture or the permissions change', async () => {
  for (const change of [{ img: 'new.png' }, { ownership: { ann: 0 } }]) { const t = creature('g'), h = await hovering(t); run('updateActor', t.actor, change); assert.equal(h.element, null); } });

test('a creature without a portrait shows its token art, also with the default icon of pf2e', () => {
  const Actor = class { static getDefaultArtwork(source) { return { img: `systems/pf2e/icons/default-icons/${source.type}.svg` }; } };
  const npc = img => { const t = creature('g'); t.actor = Object.assign(new Actor(), t.actor, { img, _source: { type: 'npc' } }); return t; };
  assert.equal(artwork(npc('icons/svg/mystery-man.svg')), 'g-token.png'); assert.equal(artwork(npc('systems/pf2e/icons/default-icons/npc.svg')), 'g-token.png'); assert.equal(artwork(npc('drawn.png')), 'drawn.png');
});

test('moving the map does not lay out the picture again', async () => {
  const h = await hovering(creature('g')); let reads = 0; const get = document.getElementById; document.getElementById = () => { reads++; return null; };
  for (let i = 0; i < 50; i++) run('canvasPan'); document.getElementById = get; assert.ok(h.element); assert.equal(reads, 0); });

test('the Configure Controls button on Home opens the controls, not the module settings', async () => {
  const { ShowArtHome } = await import('../scripts/home.js'); const rendered = [], clicks = {};
  foundry.applications.sidebar = { apps: { ControlsConfig: class { render() { rendered.push('controls'); } } } };
  game.settings.sheet = { render: () => rendered.push('settings') }; globalThis.ui = { notifications: { info() {} } };
  Object.getPrototypeOf(ShowArtHome.prototype)._onRender = () => {};
  const home = new ShowArtHome(); home.element = { querySelector: s => ({ addEventListener: (_, f) => { clicks[s] = f; } }) };
  home._onRender({}, {}); clicks['[data-action="open-controls"]'](); clicks['[data-action="open-settings"]']();
  assert.deepEqual(rendered, ['controls', 'settings']);
});

test('a player cannot fake a handout in the name of the GM', () => {
  scene({ hover: creature('g') }); const message = { userId: 'gm', sceneId: 's', tokenId: 'g' };
  onSocket(message, 'ann'); assert.equal(hover.element, null); onSocket(message, 'gm'); assert.ok(hover.element);
});
