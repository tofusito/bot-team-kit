// Bot Team Kit configurator. Runs fully in the browser; nothing is sent anywhere.

import { stillNode, syncBench } from "./zen.js";

const UI = {
  en: {
    title: "Bot Team Kit",
    heading: "One file that sets up your bot team",
    lead: "Pick your bots, set a goal and the actions that need your OK. You get one Markdown file to give to your coordinator bot, which sets up the rest.",
    presets: "Start from an example",
    bots: (n) => `${n} bots`,
    about: "Goal",
    goal: "What should this team help you with?",
    goalPh: "e.g. Ship small automation projects for clients and share them on social media",
    owner: "What should the bots call you?",
    ownerPh: "Alex",
    roles: "Bots",
    core: "Core",
    optional: "Optional",
    rename: "Name",
    approvals: "Needs your OK",
    approvalsHint: "Unticked actions are allowed without asking. Keep the risky ones ticked.",
    dark: "Dark mode",
    language: "Language",
    empty: "Choose an example or edit your team to preview team.md.",
    output: "Your team file",
    tabDoc: "Preview",
    tabMd: "Markdown",
    lines: (n) => `${n} lines`,
    copy: "Copy",
    copied: "Copied",
    download: "Download team.md",
    footer: "Unofficial community kit. Not affiliated with any bot platform.",
    helpPrompt: "Need help setting this up?",
    helpSession: "1h guided session",
    source: "Source code",
    team: "Your team"
  },
  es: {
    title: "Kit de equipo de bots",
    heading: "Un fichero que monta tu equipo de bots",
    lead: "Elige tus bots, un objetivo y qué acciones necesitan tu OK. Te llevas un único Markdown para dárselo a tu bot coordinador, que monta el resto.",
    presets: "Empieza con un ejemplo",
    bots: (n) => `${n} bots`,
    about: "Objetivo",
    goal: "¿Para qué quieres este equipo?",
    goalPh: "p. ej. Sacar pequeños proyectos de automatización para clientes y contarlos en redes",
    owner: "¿Cómo deben llamarte los bots?",
    ownerPh: "Alex",
    roles: "Bots",
    core: "Núcleo",
    optional: "Opcionales",
    rename: "Nombre",
    approvals: "Necesita tu OK",
    approvalsHint: "Lo que no marques se puede hacer sin preguntar. Deja marcado lo arriesgado.",
    dark: "Modo oscuro",
    language: "Idioma",
    empty: "Elige un ejemplo o edita tu equipo para ver team.md.",
    output: "Tu fichero del equipo",
    tabDoc: "Vista previa",
    tabMd: "Markdown",
    lines: (n) => `${n} líneas`,
    copy: "Copiar",
    copied: "Copiado",
    download: "Descargar team.md",
    footer: "Kit comunitario no oficial. Sin relación con ninguna plataforma de bots.",
    helpPrompt: "¿Necesitas ayuda para montarlo?",
    helpSession: "Sesión guiada de 1 h",
    source: "Código fuente",
    team: "Tu equipo"
  }
};

// Text used inside the generated file.
const MD = {
  en: {
    head: "# Bot team setup",
    intro: (owner) => `You are the **Coordinator** of a new bot team for ${owner}. Read this whole file, then set the team up as described in **Setup**. Until the team exists, you do the work yourself and follow the same rules.`,
    goal: "## Goal",
    noGoal: "_Not set yet. Ask the owner in one question._",
    team: "## Team",
    bot: "Bot", job: "Job",
    rules: "## Rules for every bot",
    approvals: "## Needs the owner's OK",
    noApprovals: "_Nothing. The owner chose to allow every action. Still report every action you take._",
    free: "Allowed without asking:",
    profiles: "## Bot profiles",
    does: "**Does**", never: "**Never**", routine: "**Routine**",
    profileNote: "Give each bot its own section below as its instructions, plus the Goal, the Rules and the approvals list above.",
    setup: "## Setup",
    steps: [
      "Show the owner the team you are about to create (names and one-line jobs) and wait for an OK.",
      "Create each bot in your platform and paste its profile, the Goal, the Rules and the approvals list into its instructions.",
      "Set up only the routines listed in the profiles, each one silent when there is nothing new.",
      "Run one small test task through the team and report what each bot did.",
      "Give the owner a short summary: what exists, what was tested, what is pending."
    ],
    pair: "Builder and Reviewer work as a pair: the Builder never reviews its own work, and nothing non-trivial reaches the owner before the Reviewer has seen it.",
    owner: "the owner",
    generated: "Generated with Bot Team Kit (unofficial)."
  },
  es: {
    head: "# Montaje del equipo de bots",
    intro: (owner) => `Eres el **Coordinador** de un nuevo equipo de bots para ${owner}. Lee todo este fichero y monta el equipo como indica **Montaje**. Mientras el equipo no exista, haces tú el trabajo y sigues las mismas reglas.`,
    goal: "## Objetivo",
    noGoal: "_Sin definir. Pregúntaselo al dueño en una sola pregunta._",
    team: "## Equipo",
    bot: "Bot", job: "Trabajo",
    rules: "## Reglas para todos los bots",
    approvals: "## Necesita el OK del dueño",
    noApprovals: "_Nada. El dueño ha permitido todas las acciones. Aun así, informa de cada acción que hagas._",
    free: "Permitido sin preguntar:",
    profiles: "## Perfiles de los bots",
    does: "**Hace**", never: "**Nunca**", routine: "**Rutina**",
    profileNote: "Da a cada bot su sección de abajo como instrucciones, junto con el Objetivo, las Reglas y la lista de aprobaciones de arriba.",
    setup: "## Montaje",
    steps: [
      "Enseña al dueño el equipo que vas a crear (nombres y trabajo en una línea) y espera su OK.",
      "Crea cada bot en tu plataforma y pega en sus instrucciones su perfil, el Objetivo, las Reglas y la lista de aprobaciones.",
      "Configura solo las rutinas que aparecen en los perfiles, y que todas callen si no hay nada nuevo.",
      "Pasa una tarea de prueba pequeña por el equipo e informa de lo que hizo cada bot.",
      "Da al dueño un resumen corto: qué existe, qué se ha probado y qué queda pendiente."
    ],
    pair: "Constructor y Revisor trabajan en pareja: el Constructor nunca revisa su propio trabajo y nada no trivial llega al dueño sin que el Revisor lo haya visto.",
    owner: "el dueño",
    generated: "Generado con el Kit de equipo de bots (no oficial)."
  }
};

// Pure: state -> markdown. Exported for tests via window.renderTeam.
function renderTeam(kit, s) {
  const t = MD[s.lang];
  const L = (o) => o[s.lang];
  const roles = kit.roles.filter((r) => s.roles.includes(r.id));
  const nameOf = (r) => (s.names[r.id] || "").trim() || L(r.name);
  const owner = s.owner.trim() || t.owner;
  const out = [t.head, "", t.intro(owner), "", t.goal, "", s.goal.trim() || t.noGoal, "", t.team, "",
    `| ${t.bot} | ${t.job} |`, "| --- | --- |"];
  for (const r of roles) out.push(`| ${nameOf(r)} | ${L(r.job)} |`);
  out.push("", t.rules, "");
  L(kit.rules).forEach((rule, i) => out.push(`${i + 1}. ${rule}`));
  if (s.roles.includes("builder") && s.roles.includes("reviewer")) out.push(`${L(kit.rules).length + 1}. ${t.pair}`);
  out.push("", t.approvals, "");
  const needs = kit.approvals.filter((a) => s.approvals.includes(a.id));
  const free = kit.approvals.filter((a) => !s.approvals.includes(a.id));
  if (needs.length) needs.forEach((a) => out.push(`- ${L(a)}`)); else out.push(t.noApprovals);
  if (free.length) { out.push("", t.free); free.forEach((a) => out.push(`- ${L(a)}`)); }
  out.push("", t.profiles, "", t.profileNote);
  for (const r of roles) {
    out.push("", `### ${nameOf(r)}`, "", L(r.job), "", t.does);
    L(r.does).forEach((d) => out.push(`- ${d}`));
    out.push("", t.never);
    L(r.never).forEach((d) => out.push(`- ${d}`));
    if (r.routine) out.push("", `${t.routine}: ${L(r.routine)}`);
  }
  out.push("", t.setup, "");
  t.steps.forEach((step, i) => out.push(`${i + 1}. ${step}`));
  out.push("", "---", `_${t.generated}_`, "");
  // Core role names appear inside other roles' text ("reviews the Builder's work"); keep them in sync with renames.
  let md = out.join("\n");
  for (const r of roles.filter((x) => x.core && nameOf(x) !== L(x.name))) {
    md = md.replace(new RegExp(`\\b${L(r.name)}\\b`, "g"), () => nameOf(r));
  }
  return md;
}
window.renderTeam = renderTeam;

// ---- UI wiring ----
const $ = (sel) => document.querySelector(sel);
const state = {
  // English by default; ?lang=es opens the Spanish version (shareable link).
  lang: new URLSearchParams(location.search).get("lang") === "es" ? "es" : "en",
  preset: null, goal: "", owner: "",
  roles: [], names: {}, approvals: []
};
let KIT;

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v === true) n.setAttribute(k, "");
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  for (const kid of kids.flat()) n.append(kid);
  return n;
}

function roleRow(r) {
  const u = UI[state.lang];
  const checked = state.roles.includes(r.id);
  const box = el("input", {
    type: "checkbox", id: `role-${r.id}`, checked, disabled: !!r.required,
    onchange: (e) => {
      state.roles = e.target.checked ? [...state.roles, r.id] : state.roles.filter((x) => x !== r.id);
      draw(true);
      document.getElementById(e.target.id).focus({ preventScroll: true });
    }
  });
  const name = el("input", {
    type: "text", class: "rename", "aria-label": `${u.rename}: ${r.name[state.lang]}`,
    placeholder: r.name[state.lang], value: state.names[r.id] || "", disabled: !checked,
    oninput: (e) => { state.names[r.id] = e.target.value; update(); }
  });
  return el("div", { class: "item" + (checked ? " on" : "") },
    box,
    stillNode(r),
    el("label", { for: `role-${r.id}` }, el("strong", {}, r.name[state.lang]), el("span", {}, r.job[state.lang])),
    name);
}

function approvalRow(a) {
  const on = state.approvals.includes(a.id);
  return el("label", { class: "item check" + (on ? " on" : "") },
    el("input", { type: "checkbox", checked: on,
      onchange: (e) => {
        state.approvals = e.target.checked ? [...state.approvals, a.id] : state.approvals.filter((x) => x !== a.id);
        e.target.closest(".item").classList.toggle("on", e.target.checked);
        update();
      } }),
    el("span", {}, a[state.lang]),
    el("span", { class: "stamp", "aria-hidden": "true" }, "OK"));
}

// A preset fills the goal and the bots for a type of business. Approvals stay at the safe default (all ticked).
function applyPreset(p) {
  state.preset = p.id;
  state.goal = p.goal[state.lang];
  state.roles = [...p.roles];
  state.names = {};
  state.approvals = KIT.approvals.map((a) => a.id);
  $("#goal").value = state.goal;
  draw(true);
  $('.preset[aria-pressed="true"]').focus({ preventScroll: true });
}

function presetCards() {
  const u = UI[state.lang];
  return (KIT.presets || []).map((p) => el("button", {
    type: "button", class: "preset",
    "aria-pressed": state.preset === p.id ? "true" : "false",
    onclick: () => applyPreset(p)
  }, el("strong", {}, p.name[state.lang]),
    el("span", { class: "preset-meta" },
      el("span", { class: "faces" }, ...p.roles.map((id) => stillNode(KIT.roles.find((r) => r.id === id)))),
      u.bots(p.roles.length))));
}

// Small Markdown-to-HTML for the subset renderTeam writes: headings, paragraphs,
// tables, lists, **bold**, _quiet_ and ---. Escapes everything else.
function mdToHtml(md, okHeading) {
  const esc = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (x) => esc(x)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|\s)_(.+?)_(?=\s|$|[.,:;])/g, '$1<span class="quiet">$2</span>');
  const lines = md.split("\n");
  const html = [];
  let okNext = false; // only the first list under the approvals heading gets the OK stamps
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    let m;
    if ((m = line.match(/^(#{1,3}) (.*)$/))) {
      const lvl = m[1].length;
      okNext = lvl === 2 && line === okHeading;
      html.push(`<h${lvl}>${inline(m[2])}</h${lvl}>`);
    } else if (line === "---") {
      okNext = false;
      html.push("<hr>");
    } else if (line.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++]);
      i--;
      const cells = (r) => r.slice(1, -1).split(" | ").map((c) => c.trim());
      const [head, , ...body] = rows;
      html.push("<table><thead><tr>" + cells(head).map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>" +
        body.map((r) => "<tr>" + cells(r).map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>").join("") + "</tbody></table>");
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items = [];
      while (i < lines.length && (ordered ? /^\d+\. /.test(lines[i]) : lines[i].startsWith("- "))) {
        items.push(lines[i++].replace(/^(- |\d+\. )/, ""));
      }
      i--;
      const ok = !ordered && okNext;
      okNext = false;
      const tag = ordered ? "ol" : "ul";
      html.push(`<${tag}${ok ? ' class="ok"' : ""}>` + items.map((x) =>
        `<li>${ok ? '<span class="stamp" aria-hidden="true">OK</span><span>' + inline(x) + "</span>" : inline(x)}</li>`).join("") + `</${tag}>`);
    } else {
      okNext = false;
      html.push(`<p>${inline(line)}</p>`);
    }
  }
  return html.join("");
}

function showTab(which) {
  state.tab = which;
  const doc = which === "doc";
  $("#doc").hidden = !doc;
  $("#preview").hidden = doc;
  $("#tab-doc").setAttribute("aria-selected", String(doc));
  $("#tab-md").setAttribute("aria-selected", String(!doc));
}

function draw(changed = false) {
  const u = UI[state.lang];
  document.documentElement.lang = state.lang;
  document.title = u.title;
  $(".lang").setAttribute("aria-label", u.language);
  $("#zen-mode").setAttribute("aria-label", u.dark);
  $("#title").textContent = u.heading;
  $("#lead").textContent = u.lead;
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
  $("#presets-label").textContent = u.presets;
  $("#presets").replaceChildren(...presetCards());
  $("#about-label").textContent = u.about;
  $("#goal-label").textContent = u.goal;
  $("#goal").placeholder = u.goalPh;
  $("#owner-label").textContent = u.owner;
  $("#owner").placeholder = u.ownerPh;
  $("#roles-label").textContent = u.roles;
  $("#core-label").textContent = u.core;
  $("#optional-label").textContent = u.optional;
  $("#core").replaceChildren(...KIT.roles.filter((r) => r.core).map(roleRow));
  $("#optional").replaceChildren(...KIT.roles.filter((r) => !r.core).map(roleRow));
  $("#approvals-label").textContent = u.approvals;
  $("#approvals-hint").textContent = u.approvalsHint;
  $("#approvals").replaceChildren(...KIT.approvals.map(approvalRow));
  $("#output-label").textContent = u.output;
  $("#tab-doc").textContent = u.tabDoc;
  $("#tab-md").textContent = u.tabMd;
  $("#copy").textContent = u.copy;
  $("#download").textContent = u.download;
  $("#footer-text").textContent = u.footer;
  $("#help-prompt").textContent = u.helpPrompt;
  $("#help-session").textContent = u.helpSession;
  $("#source").textContent = u.source;
  $("#bench").setAttribute("aria-label", u.team);
  $("#empty").textContent = u.empty;
  update(changed);
}

let nodTimer;
function update(changed = true) {
  const bench = $("#bench");
  const L = (o) => o[state.lang];
  syncBench(bench, KIT.roles.filter((r) => state.roles.includes(r.id))
    .map((role) => ({ role, name: (state.names[role.id] || "").trim() || L(role.name) })));
  if (changed) {
    $("#empty").hidden = true;
    $(".sheet").hidden = false;
    clearTimeout(nodTimer);
    const typing = document.activeElement.matches('textarea, input[type="text"]');
    nodTimer = setTimeout(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      bench.querySelectorAll(".face").forEach((face, i) => {
        face.getAnimations().forEach(animation => animation.cancel());
        face.animate([
          { transform: "translateY(0)" },
          { transform: "translateY(3px) scaleY(.95)", offset: .4 },
          { transform: "translateY(0)" }
        ], { duration: 280, delay: i * 24, easing: "ease-in-out" });
      });
    }, typing ? 450 : 0);
  }
  if ($(".sheet").hidden) return;
  const md = renderTeam(KIT, state);
  $("#preview").textContent = md;
  $("#doc").innerHTML = mdToHtml(md, MD[state.lang].approvals);
  $("#meta").textContent = UI[state.lang].lines(md.split("\n").length);
}

function setLang(next) {
  const from = state.lang;
  if (next === from) return;
  state.lang = next;
  // An untouched preset goal follows the language switch.
  const p = (KIT.presets || []).find((x) => x.id === state.preset);
  if (p && state.goal === p.goal[from]) { state.goal = p.goal[state.lang]; $("#goal").value = state.goal; }
  const url = new URL(location.href);
  if (next === "es") url.searchParams.set("lang", "es"); else url.searchParams.delete("lang");
  history.replaceState(null, "", url);
  draw();
}

async function main() {
  const root = document.documentElement;
  const mode = $("#zen-mode");
  mode.setAttribute("aria-pressed", String(root.dataset.zen === "dark"));
  mode.addEventListener("click", () => {
    root.dataset.zen = root.dataset.zen === "dark" ? "light" : "dark";
    mode.setAttribute("aria-pressed", String(root.dataset.zen === "dark"));
    try { localStorage.setItem("tofusito.theme", root.dataset.zen); } catch {}
  });
  KIT = await (await fetch("kit.json")).json();
  KIT.roles.forEach((role, index) => { role.zen = index % 3; });
  state.roles = KIT.roles.filter((r) => r.core).map((r) => r.id);
  state.approvals = KIT.approvals.map((a) => a.id);
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  $(".tabs").addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    showTab(state.tab === "doc" ? "md" : "doc");
    $('.tabs [aria-selected="true"]').focus();
  });
  $("#tab-doc").addEventListener("click", () => showTab("doc"));
  $("#tab-md").addEventListener("click", () => showTab("md"));
  $("#goal").addEventListener("input", (e) => {
    state.goal = e.target.value;
    if (state.preset) { state.preset = null; $("#presets").replaceChildren(...presetCards()); }
    update();
  });
  $("#owner").addEventListener("input", (e) => { state.owner = e.target.value; update(); });
  $("#copy").addEventListener("click", async () => {
    await navigator.clipboard.writeText($("#preview").textContent);
    const b = $("#copy"); b.textContent = UI[state.lang].copied;
    setTimeout(() => { b.textContent = UI[state.lang].copy; }, 1500);
  });
  $("#download").addEventListener("click", () => {
    const blob = new Blob([$("#preview").textContent], { type: "text/markdown" });
    const a = el("a", { href: URL.createObjectURL(blob), download: "team.md" });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  showTab("doc");
  draw();
}

main();
