(() => {
  "use strict";
  const root = document.documentElement;
  const KEY = "h4nn3sul:portfolio";
  const QUESTS = "h4nn3sul:quests";
  const moods = ["compiling", "retrying", "balancing", "tuning", "borrowing", "sliderbreak"];
  const eggLines = [
    "der punkt war dekorativ.",
    "immer noch dekorativ.",
    "okay.",
    "sliderbreak.",
    "die wolke kann warten. du offenbar nicht."
  ];

  function resolved() {
    return root.dataset.theme === "dark" ? "dark" : "light";
  }
  function apply(theme) {
    const next = theme === "dark" ? "dark" : "light";
    root.dataset.theme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === "dark" ? "#0c0c0e" : "#efeae1";
    try { localStorage.setItem(KEY, next); } catch {}
  }
  document.getElementById("themeBtn")?.addEventListener("click", () => {
    apply(resolved() === "dark" ? "light" : "dark");
  });

  const moodBtn = document.getElementById("mood");
  let moodI = 0;
  moodBtn?.addEventListener("click", () => {
    moodI = (moodI + 1) % moods.length;
    moodBtn.textContent = moods[moodI];
  });

  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(QUESTS) || "{}"); } catch { return {}; }
  })();
  document.querySelectorAll("[data-quest]").forEach((btn) => {
    const id = btn.dataset.quest;
    const on = !!saved[id];
    btn.setAttribute("aria-pressed", String(on));
    btn.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const next = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(next));
      saved[id] = next;
      try { localStorage.setItem(QUESTS, JSON.stringify(saved)); } catch {}
    });
  });

  let taps = 0;
  const egg = document.getElementById("egg");
  document.getElementById("sigilLink")?.addEventListener("click", (e) => {
    if (location.hash === "#top" || location.hash === "") {
      /* allow jump, still count */
    }
    taps += 1;
    if (taps >= 3 && egg) egg.textContent = eggLines[Math.min(taps - 3, eggLines.length - 1)];
    if (taps === 5) e.preventDefault();
  });

  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (e.key === "t" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      apply(resolved() === "dark" ? "light" : "dark");
    }
  });
})();
