{
  const posts = window.L2M_POSTS || [];
  const pillars = { news: "The News", wild: "Wild Bets", how: "How It Works" };
  const stages = ["Discovery", "Trials", "Approval", "The deal", "Market"];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const feed = document.getElementById("feed");
  const empty = document.getElementById("empty");
  const q = document.getElementById("q");
  let pillar = "all", stage = "all";

  const when = d => {
    if (!d) return "Coming soon";
    const [y, m, day] = d.split("-").map(Number);
    return new Date(y, m - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  };

  // Five segments, filled up to the story's stage; the deal segment is amber
  const track = n => `<div class="trk" role="img" aria-label="Stage ${n} of 5: ${esc(stages[n - 1] || "")}">${
    stages.map((s, i) => `<i class="${i < n ? "on" : ""}${i === 3 ? " deal" : ""}"></i>`).join("")}</div>`;

  const card = p => `
    <article class="post">
      <div class="meta"><span>${esc(when(p.date))}</span><span class="stg${p.stage === 4 ? " deal" : ""}">${esc(stages[p.stage - 1] || "")}</span></div>
      ${track(p.stage)}
      <h3>${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : esc(p.title)}</h3>
      <p class="blurb">${esc(p.blurb)}</p>
      ${p.sources.length ? `<details class="src"><summary>Sources (${p.sources.length})</summary><ul>${p.sources.map(([n, u]) =>
        `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>` : esc(n)}</li>`).join("")}</ul></details>` : ""}
      <div class="tags"><span class="tag ${esc(p.pillar)}">${esc(pillars[p.pillar] || p.pillar)}</span><span class="tag">${esc(p.series)}</span></div>
    </article>`;

  const render = () => {
    const term = q.value.trim().toLowerCase();
    const list = posts.filter(p =>
      (pillar === "all" || p.pillar === pillar) &&
      (stage === "all" || String(p.stage) === stage) &&
      (!term || [p.title, p.blurb, p.series, ...p.sources.map(s => s[0])].join(" ").toLowerCase().includes(term)));
    feed.innerHTML = list.map(card).join("");
    empty.hidden = list.length > 0;
    empty.textContent = pillar === "wild" && !term
      ? "The first Wild Bets are coming soon."
      : "No stories match that yet.";
  };

  const group = (id, key, set) => document.getElementById(id).addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    set(b.dataset[key]);
    document.querySelectorAll(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", x === b));
    render();
  });
  group("chips", "p", v => (pillar = v));
  group("stages", "s", v => (stage = v));
  q.addEventListener("input", render);
  render();

  // Cards shrink slightly as the next one stacks over them
  const cards = [...document.querySelectorAll(".pcard")];
  const stackFx = () => {
    if (innerWidth <= 720) return cards.forEach(c => (c.style.transform = ""));
    cards.forEach((c, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const gap = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
      const t = Math.min(1, Math.max(0, 1 - gap / c.offsetHeight));
      c.style.transform = `scale(${1 - t * 0.05})`;
    });
  };
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("scroll", stackFx, { passive: true });
    addEventListener("resize", stackFx);
  }

  document.getElementById("yr").textContent = new Date().getFullYear();
}
