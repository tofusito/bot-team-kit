const zenPaths = ["M6 44C6 -8 94 -8 94 44V56C94 108 6 108 6 56Z", "M4 68C4 40 29 6 50 6S96 42 96 68Q96 95 50 95T4 68", "M5 38Q5 6 37 6H63Q95 6 95 38V62Q95 94 63 94H37Q5 94 5 62Z"];
const colors = ["#47bf9c", "#ff8069", "#7257ee"];

export function stillNode(role) {
  const face = document.createElement("span");
  face.className = "face";
  face.setAttribute("aria-hidden", "true");
  face.innerHTML = `<svg viewBox="0 0 100 100">
    <path fill="${colors[role.zen]}" d="${zenPaths[role.zen]}"/>
    <g fill="white">
      <rect x="34" y="41" width="9" height="18" rx="4.5"/>
      <rect x="57" y="41" width="9" height="18" rx="4.5"/>
    </g>
  </svg>`;
  return face;
}

export function syncBench(bench, team) {
  const previous = new Map();
  if (team.length < bench.children.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (const bot of bench.children) previous.set(bot, bot.offsetLeft);
  }
  bench.classList.toggle("crowded", team.length > 6);
  const existing = new Map([...bench.children].map(node => [node.dataset.id, node]));
  const bots = team.map(({ role, name }, index) => {
    let bot = existing.get(role.id);
    if (!bot) {
      bot = document.createElement("li");
      bot.dataset.id = role.id;
      bot.className = role.required ? "bot lead" : "bot";
      const label = document.createElement("span");
      label.className = "bot-name";
      bot.append(stillNode(role), label);
    }
    bot.style.setProperty("--order", index);
    bot.title = name;
    bot.lastChild.textContent = name;
    return bot;
  });
  // Keep existing faces mounted so edits don’t restart their blink or entrance.
  for (const bot of existing.values()) {
    if (!bots.includes(bot)) bot.remove();
  }
  bots.forEach((bot, i) => {
    if (bench.children[i] !== bot) bench.insertBefore(bot, bench.children[i] || null);
  });
  for (const bot of bots) {
    if (!previous.has(bot)) continue;
    const dx = previous.get(bot) - bot.offsetLeft;
    if (dx) bot.animate([{ translate: dx + "px" }, { translate: "0px" }], {
      duration: 180, easing: "ease-out"
    });
  }
}
