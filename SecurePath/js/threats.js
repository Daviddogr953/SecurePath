document.addEventListener("DOMContentLoaded", () => {

  const scenarios = document.querySelectorAll(".scenario");

  // ---------- Accordion ----------
  scenarios.forEach((sc) => {
    const top  = sc.querySelector(".scenario-top");
    const body = sc.querySelector(".scenario-body");
    const steps    = Array.from(sc.querySelectorAll(".step"));
    const stepBtns = Array.from(sc.querySelectorAll(".step-btn"));

    function injectKeyBadges(stepEl) {
      const choicesDiv = stepEl.querySelector(".choices");
      if (!choicesDiv) return;

      const choices = Array.from(choicesDiv.querySelectorAll(".choice"));
      choices.forEach((choice, idx) => {
        if (choice.querySelector(".key-badge")) return; // already injected
        const badge = document.createElement("span");
        badge.className = "key-badge";
        badge.setAttribute("aria-hidden", "true");
        badge.textContent = String(idx + 1);
        choice.insertBefore(badge, choice.firstChild);
        choice.setAttribute("aria-label", "Option " + (idx + 1) + ": " + (choice.textContent.trim()));
        choice.style.display = "flex";
        choice.style.alignItems = "flex-start";
        choice.style.gap = "10px";
        choice.style.textAlign = "left";
      });

      // Add keyboard hint below choices (only once)
      if (!choicesDiv.nextElementSibling || !choicesDiv.nextElementSibling.classList.contains("choices-hint")) {
        const hint = document.createElement("p");
        hint.className = "choices-hint";
        hint.setAttribute("aria-hidden", "true");
        hint.textContent = "Tip: press 1, 2 or 3 on your keyboard to select an option";
        choicesDiv.insertAdjacentElement("afterend", hint);
      }
    }

    function showStep(i) {
      steps.forEach(s => {
        s.hidden = s.dataset.step !== String(i);
        // Inject key badges when the choices step becomes visible
        if (!s.hidden && s.querySelector(".choices")) {
          injectKeyBadges(s);
        }
      });
      stepBtns.forEach(b =>
        b.dataset.active = (b.dataset.step === String(i)) ? "true" : "false"
      );
    }
    showStep(0);

    top.addEventListener("click", () => {
      const isOpen = !body.hidden;

      // Close all
      scenarios.forEach(other => {
        other.querySelector(".scenario-body").hidden = true;
        other.dataset.open = "false";
      });

      // Open this one if it was closed
      if (!isOpen) {
        body.hidden = false;
        sc.dataset.open = "true";

        // Re-render Lucide icons in newly visible content
        if (typeof lucide !== "undefined") lucide.createIcons();

        // Mark as explored in localStorage
        const key = sc.dataset.key;
        if (key) {
          const explored = JSON.parse(localStorage.getItem("sp_explored") || "[]");
          if (!explored.includes(key)) {
            explored.push(key);
            localStorage.setItem("sp_explored", JSON.stringify(explored));
          }
          updateExplored();
        }
      }
    });

    // Step navigation
    stepBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        showStep(btn.dataset.step);
      });
    });

    // Choice feedback
    sc.querySelectorAll(".choice").forEach(choice => {
      choice.addEventListener("click", (e) => {
        e.stopPropagation();

        // Disable all choices in this step once one is picked
        const step = choice.closest(".step");
        step.querySelectorAll(".choice").forEach(c => {
          c.disabled = true;
          c.style.opacity = ".65";
          c.style.cursor = "default";
        });
        choice.style.opacity = "1";

        const feedback = step.querySelector(".feedback");
        const ok = choice.dataset.correct === "true";

        choice.style.borderColor  = ok ? "rgba(0,220,100,.7)"  : "rgba(255,70,80,.7)";
        choice.style.background   = ok ? "rgba(0,220,100,.12)" : "rgba(255,70,80,.1)";
        choice.style.color        = ok ? "#6effc0"             : "#ff8a9e";

        feedback.hidden = false;
        feedback.textContent = ok
          ? "Correct — good decision."
          : "Not the best choice — review the red flags above.";
        feedback.dataset.ok = ok ? "true" : "false";
      });
    });

    sc.querySelectorAll(".feedback").forEach(f => { f.hidden = true; });
  });

  // ---------- Keyboard shortcuts for choices (1, 2, 3) ----------
  document.addEventListener("keydown", (e) => {
    const num = parseInt(e.key, 10);
    if (isNaN(num) || num < 1 || num > 9) return;

    // Find the currently open scenario
    const openSc = document.querySelector(".scenario[data-open='true']");
    if (!openSc) return;

    // Find the currently visible step that contains choices
    const visibleChoiceStep = Array.from(openSc.querySelectorAll(".step")).find(s => {
      return !s.hidden && s.querySelector(".choices");
    });
    if (!visibleChoiceStep) return;

    // Get the choice at position num-1 (1-indexed)
    const choices = Array.from(visibleChoiceStep.querySelectorAll(".choice"));
    const target = choices[num - 1];
    if (target && !target.disabled) {
      target.click();
      target.focus();
    }
  });

  // ---------- Category filter ----------
  const pills    = document.querySelectorAll(".filter-pill");
  const cards    = document.querySelectorAll(".scenario");
  const noResults = document.getElementById("noResults");

  // Count per category
  const counts = {};
  cards.forEach(c => {
    const cat = c.dataset.category;
    if (cat) counts[cat] = (counts[cat] || 0) + 1;
  });

  // Fill in pill counts
  pills.forEach(pill => {
    const f = pill.dataset.filter;
    const countEl = pill.querySelector(".pill-count");
    if (countEl && f !== "all") {
      countEl.textContent = counts[f] || 0;
    }
  });

  pills.forEach(pill => {
    pill.addEventListener("click", () => {
      pills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");

      const f = pill.dataset.filter;
      let visible = 0;
      cards.forEach(card => {
        const show = f === "all" || card.dataset.category === f;
        card.style.display = show ? "" : "none";
        if (show) visible++;
      });

      if (noResults) noResults.hidden = visible > 0;
    });
  });

  // ---------- Completion tracker ----------
  function updateExplored() {
    const all = document.querySelectorAll(".scenario");
    const total = all.length;
    const explored = JSON.parse(localStorage.getItem("sp_explored") || "[]");
    const count = explored.length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;

    const text = document.getElementById("explored-text");
    const fill = document.getElementById("explored-fill");
    if (text) text.textContent = count + " / " + total + " case studies explored";
    if (fill) fill.style.width = pct + "%";

    // Add checkmark badge to completed cards
    all.forEach(card => {
      const key = card.dataset.key;
      const top = card.querySelector(".scenario-top");
      if (!top) return;
      let badge = top.querySelector(".done-badge");
      if (explored.includes(key)) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "done-badge";
          badge.textContent = "✓";
          badge.title = "Explored";
          top.querySelector(".card-header-row").appendChild(badge);
        }
      }
    });
  }

  // Init explored state on page load
  updateExplored();

  // ---------- Back to top ----------
  const btt = document.getElementById("backToTop");
  if (btt) {
    window.addEventListener("scroll", () => {
      btt.classList.toggle("visible", window.scrollY > 400);
    }, { passive: true });
    btt.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

});
