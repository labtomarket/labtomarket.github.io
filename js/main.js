{
  const posts = window.L2M_POSTS || [];
  const pillars = { news: "The News", wild: "Wild Bets", how: "How It Works" };
  const stages = ["Discovery", "Trials", "Approval", "The deal", "Market"];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Hero pipeline: the dot stops at a stage, then that stage lights up ---------- */
  const pipe = document.getElementById("pipe");
  const steps = [...pipe.querySelectorAll("li")];
  if (still) {
    steps.forEach(li => li.classList.add("on"));
  } else {
    const dot = document.createElement("i");
    dot.className = "dot";
    pipe.append(dot);
    let at = 0;
    const place = i => (dot.style.transform = `translateY(${steps[i].offsetTop + 6}px)`);
    const light = i => steps.forEach((li, k) => {
      li.classList.toggle("on", k === i);
      li.classList.toggle("past", k < i);
    });
    const go = i => {
      at = i;
      place(i);
      dot.classList.toggle("money", i === 3);
      setTimeout(() => at === i && light(i), 650); // the travel takes .7s; light as it lands
      setTimeout(() => (i < 4 ? go(i + 1) : reset()), i < 4 ? 1900 : 3200);
    };
    const reset = () => {
      dot.classList.add("jump");
      light(-1);
      place(0);
      void dot.offsetWidth;
      dot.classList.remove("jump");
      setTimeout(() => go(0), 400);
    };
    addEventListener("resize", () => {
      dot.classList.add("jump");
      place(at);
      void dot.offsetWidth;
      dot.classList.remove("jump");
    });
    reset();
  }

  /* ---------- Stories ---------- */
  const feed = document.getElementById("feed");
  const empty = document.getElementById("empty");
  const q = document.getElementById("q");
  let pillar = "all", stage = "all";

  const when = d => {
    if (!d) return "";
    const [y, m, day] = d.split("-").map(Number);
    return new Date(y, m - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  };

  const track = n => `<div class="trk" role="img" aria-label="Stage ${n} of 5: ${esc(stages[n - 1] || "")}">${
    stages.map((s, i) => `<i class="${i < n ? "on" : ""}${i === 3 ? " deal" : ""}"></i>`).join("")}</div>`;

  // One story = one row: stage on the left, the story in the middle, kind and status on the right
  const card = p => {
    const date = when(p.date);
    const title = p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : esc(p.title);
    const src = p.sources.length ? `<details class="src"><summary>Sources</summary><ul>${p.sources.map(([n, u]) =>
      `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>` : esc(n)}</li>`).join("")}</ul></details>` : "";
    return `
    <article class="row">
      <div class="r-stage"><span class="stg${p.stage === 4 ? " deal" : ""}">${esc(stages[p.stage - 1] || "")}</span>${track(p.stage)}</div>
      <div class="r-main"><h3>${title}</h3><p class="blurb">${esc(p.blurb)}</p>${src}</div>
      <div class="r-side"><span class="pil ${esc(p.pillar)}">${esc(pillars[p.pillar] || p.pillar)}</span><span class="when">${date ? esc(date) : "Coming soon"}</span></div>
    </article>`;
  };

  const render = () => {
    const term = q.value.trim().toLowerCase();
    const list = posts.filter(p =>
      (pillar === "all" || p.pillar === pillar) &&
      (stage === "all" || String(p.stage) === stage) &&
      (!term || [p.title, p.blurb, p.series, ...p.sources.map(s => s[0])].join(" ").toLowerCase().includes(term)));
    feed.innerHTML = list.map(card).join("");
    empty.hidden = list.length > 0;
    empty.textContent = pillar === "wild" && !term ? "The first Wild Bets are coming soon." : "No stories match that yet.";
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

  /* ---------- What we cover: each card shrinks a little as the next stacks over it ---------- */
  const cards = [...document.querySelectorAll(".pcard")];
  const stackFx = () => cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next) return;
    const gap = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
    const t = Math.min(1, Math.max(0, 1 - gap / c.offsetHeight));
    c.style.transform = `scale(${1 - t * 0.06})`;
  });
  if (!still) {
    addEventListener("scroll", stackFx, { passive: true });
    addEventListener("resize", stackFx);
    stackFx();
  }

  document.getElementById("yr").textContent = new Date().getFullYear();
}
