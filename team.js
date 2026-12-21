// The team on the desk: one live avatar per chosen bot (open-bot-avatar, vendored, MIT).
// Small still avatars for lists come from the same definitions.
// Avatars are decoration: if the library or avatars.json fails to load, every
// function here quietly does nothing and the configurator still works.

let lib = null; // { getExample, renderAvatarSvg, validateAvatar, mountAvatar } once loaded
const DEFS = {};
const live = new Map(); // role id -> { node, avatar, timer }
const stills = new Map(); // "shape color size" -> svg markup
const calm = matchMedia("(prefers-reduced-motion: reduce)");

export async function loadAvatars() {
  const [core, dom, raw] = await Promise.all([
    import("./vendor/open-bot-avatar/index.js"),
    import("./vendor/open-bot-avatar/dom/index.js"),
    fetch("avatars.json").then((r) => r.json())
  ]);
  for (const [id, d] of Object.entries(raw)) {
    const r = core.validateAvatar(d);
    if (r.ok) DEFS[id] = r.value;
  }
  lib = { ...core, mountAvatar: dom.mountAvatar };
}

const definitionOf = (role) => role.avatar && (DEFS[role.avatar.shape] || lib.getExample(role.avatar.shape));

/** Decorative still avatar as an SVG string, cached. "" when unavailable. */
function stillSvg(role, size) {
  if (!lib || !role?.avatar) return "";
  const key = `${role.avatar.shape} ${role.avatar.color} ${size}`;
  if (!stills.has(key)) {
    let svg = "";
    try {
      const def = definitionOf(role);
      if (def) svg = lib.renderAvatarSvg(def, { color: role.avatar.color, size });
    } catch { /* leave it blank */ }
    stills.set(key, svg);
  }
  return stills.get(key);
}

export function stillNode(role, size, cls = "face") {
  const span = document.createElement("span");
  span.className = cls;
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = stillSvg(role, size);
  span.querySelector("title")?.remove(); // decorative: the bot's name is in the text next to it
  return span;
}

function mount(host, role) {
  const def = lib && definitionOf(role);
  if (def) {
    try {
      return lib.mountAvatar(host, { definition: def, color: role.avatar.color, followPointer: !calm.matches, label: "" });
    } catch { /* fall through */ }
  }
  return { update() {}, destroy() {} };
}

/**
 * Keep the bench in sync with the chosen bots: mount new ones (they arrive happy),
 * remove the ones that left, keep order and names. Existing avatars keep running,
 * and a node is only moved when it is out of place (moving restarts its CSS animation).
 */
export function syncBench(bench, team) {
  const ids = new Set(team.map((t) => t.role.id));
  for (const [id, b] of live) {
    if (!ids.has(id)) { clearTimeout(b.timer); b.avatar.destroy(); b.node.remove(); live.delete(id); }
  }
  bench.classList.toggle("crowded", team.length > 6);
  team.forEach(({ role, name }, i) => {
    let b = live.get(role.id);
    if (!b) {
      const node = document.createElement("li");
      node.className = "bot" + (role.required ? " lead" : "");
      const host = document.createElement("div");
      host.className = "bot-avatar";
      const label = document.createElement("span");
      label.className = "bot-name";
      node.append(host, label);
      bench.insertBefore(node, bench.children[i] ?? null);
      b = { node, avatar: mount(host, role), timer: 0 };
      live.set(role.id, b);
      if (bench.dataset.ready) react([role.id], { mood: "happy" }, 1400);
    } else if (bench.children[i] !== b.node) {
      bench.insertBefore(b.node, bench.children[i] ?? null);
    }
    const label = b.node.querySelector(".bot-name");
    if (label.textContent !== name) { label.textContent = name; b.node.title = name; }
  });
  bench.dataset.ready = "1";
}

/** Show a state or mood for a moment, then return to idle. ids: role ids, or null for everyone. */
export function react(ids, look, ms) {
  for (const [id, b] of live) {
    if (ids && !ids.includes(id)) continue;
    clearTimeout(b.timer);
    b.avatar.update({ state: look.state || "idle", mood: look.mood || "neutral" });
    b.timer = setTimeout(() => b.avatar.update({ state: "idle", mood: "neutral" }), ms);
  }
}
