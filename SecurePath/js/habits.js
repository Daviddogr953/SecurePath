document.addEventListener("DOMContentLoaded", function () {
  const TOTAL_HABITS = 30;
  const STORE_KEY = "sp_habits_done";

  // ── Load saved ──
  function getAdopted() {
    try { return new Set(JSON.parse(localStorage.getItem(STORE_KEY) || "[]")); }
    catch { return new Set(); }
  }
  function saveAdopted(set) {
    localStorage.setItem(STORE_KEY, JSON.stringify([...set]));
  }

  // ── Render checklist buttons ──
  function renderCards() {
    const adopted = getAdopted();
    document.querySelectorAll(".habit-card[data-habit]").forEach(card => {
      const id = card.dataset.habit;
      let btn = card.querySelector(".habit-check-btn");
      if (!btn) {
        btn = document.createElement("button");
        btn.className = "habit-check-btn";
        btn.setAttribute("aria-pressed", "false");
        btn.setAttribute("type", "button");
        card.appendChild(btn);
        btn.addEventListener("click", () => {
          const a = getAdopted();
          if (a.has(id)) { a.delete(id); } else { a.add(id); }
          saveAdopted(a);
          updateCard(card, a.has(id));
          updateProgress(a);
        });
      }
      updateCard(card, adopted.has(id));
    });
    updateProgress(adopted);
  }

  function updateCard(card, done) {
    const btn = card.querySelector(".habit-check-btn");
    if (!btn) return;
    btn.textContent = done ? "✓ Adopted" : "Mark as adopted";
    btn.setAttribute("aria-pressed", done ? "true" : "false");
    card.classList.toggle("habit-done", done);
  }

  function updateProgress(adopted) {
    const count = adopted.size;
    const pct = Math.round((count / TOTAL_HABITS) * 100);
    const label = document.getElementById("habits-progress-label");
    const fill = document.getElementById("habits-progress-fill");
    const grade = document.getElementById("habits-grade");
    if (label) label.textContent = count + " / " + TOTAL_HABITS + " habits adopted";
    if (fill) fill.style.width = pct + "%";
    if (grade) {
      if (pct >= 90) { grade.textContent = "Security Champion"; grade.className = "habits-grade grade-gold"; }
      else if (pct >= 70) { grade.textContent = "Cyber Aware"; grade.className = "habits-grade grade-teal"; }
      else if (pct >= 40) { grade.textContent = "Developing"; grade.className = "habits-grade grade-orange"; }
      else if (pct > 0)   { grade.textContent = "Just Starting"; grade.className = "habits-grade grade-dim"; }
      else { grade.textContent = ""; }
    }
  }

  renderCards();

  // ── Smooth-scroll jump nav ──
  document.querySelectorAll(".jump-pill").forEach(a => {
    a.addEventListener("click", e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute("href"));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // ── Security Self-Assessment ──
  const SA_QUESTIONS = [
    { q: "Do you use a unique password for every account?", section: "sec-passwords", tip: "Reusing passwords means one breach compromises all your accounts. Use a password manager." },
    { q: "Do you have multi-factor authentication enabled on your key accounts (email, bank, cloud)?", section: "sec-passwords", tip: "MFA blocks 99.9% of automated attacks. Enable it on email, banking, and social media first." },
    { q: "Do you check links and sender domains before clicking in emails?", section: "sec-phishing", tip: "Phishing is the leading attack vector. Always hover links and verify sender domains before clicking." },
    { q: "Do you report suspicious emails to your IT team or forward them to report@phishing.gov.uk?", section: "sec-phishing", tip: "Reporting helps protect everyone. Forward suspicious emails to report@phishing.gov.uk (UK)." },
    { q: "Are all your devices set to install updates automatically?", section: "sec-devices", tip: "Many attacks exploit known vulnerabilities patched months ago. Enable automatic updates everywhere." },
    { q: "Do you lock your screen every time you step away from your computer?", section: "sec-devices", tip: "An unlocked device gives anyone instant access. Use Win+L or Ctrl+Cmd+Q to lock instantly." },
    { q: "Do you use a VPN or personal hotspot when accessing sensitive accounts on public Wi-Fi?", section: "sec-networks", tip: "Public Wi-Fi can be intercepted. Use a VPN or your phone hotspot for sensitive tasks." },
    { q: "Do you follow the 3-2-1 backup rule (3 copies, 2 media types, 1 offsite)?", section: "sec-data", tip: "Backups are your primary defence against ransomware. Without them, you pay or lose everything." },
  ];

  const saBody       = document.getElementById("sa-body");
  const saResults    = document.getElementById("sa-results");
  const saQuestion   = document.getElementById("sa-question");
  const saStepLabel  = document.getElementById("sa-step-label");
  const saProgressBar= document.getElementById("sa-progress-bar");
  const saProgressWrap= document.getElementById("sa-progress-wrap");
  const saYes        = document.getElementById("sa-yes");
  const saNo         = document.getElementById("sa-no");
  const saScoreNum   = document.getElementById("sa-score-num");
  const saGrade      = document.getElementById("sa-grade");
  const saFeedback   = document.getElementById("sa-feedback-list");
  const saRetake     = document.getElementById("sa-retake");
  const saRingFill   = document.getElementById("sa-ring-fill");

  let saIdx = 0;
  let saAnswers = [];

  function saStart() {
    saIdx = 0;
    saAnswers = [];
    if (saBody) saBody.hidden = false;
    if (saResults) saResults.hidden = true;
    saShowQ();
  }

  function saShowQ() {
    if (saIdx >= SA_QUESTIONS.length) { saShowResults(); return; }
    const q = SA_QUESTIONS[saIdx];
    if (saQuestion) saQuestion.textContent = q.q;
    if (saStepLabel) saStepLabel.textContent = "Question " + (saIdx + 1) + " of " + SA_QUESTIONS.length;
    if (saProgressBar) saProgressBar.style.width = Math.round((saIdx / SA_QUESTIONS.length) * 100) + "%";
    if (saProgressWrap) saProgressWrap.setAttribute("aria-valuenow", saIdx);
  }

  function saAnswer(yes) {
    saAnswers.push(yes);
    saIdx++;
    saShowQ();
  }

  function saShowResults() {
    if (saBody) saBody.hidden = true;
    if (saResults) saResults.hidden = false;
    if (saProgressBar) saProgressBar.style.width = "100%";

    const score = saAnswers.filter(Boolean).length;
    const total = SA_QUESTIONS.length;
    if (saScoreNum) saScoreNum.textContent = score;

    // Animate ring
    if (saRingFill) {
      const circumference = 2 * Math.PI * 52;
      saRingFill.style.strokeDasharray = circumference;
      saRingFill.style.strokeDashoffset = circumference;
      requestAnimationFrame(() => {
        saRingFill.style.transition = "stroke-dashoffset 1s ease";
        saRingFill.style.strokeDashoffset = circumference - (score / total) * circumference;
      });
    }

    // Grade
    const pct = (score / total) * 100;
    let gradeText, gradeClass;
    if (pct >= 90)       { gradeText = "Security Champion"; gradeClass = "grade-gold"; }
    else if (pct >= 70)  { gradeText = "Cyber Aware"; gradeClass = "grade-teal"; }
    else if (pct >= 50)  { gradeText = "Developing"; gradeClass = "grade-orange"; }
    else                 { gradeText = "Needs Attention"; gradeClass = "grade-red"; }
    if (saGrade) { saGrade.textContent = gradeText; saGrade.className = "sa-grade " + gradeClass; }

    // Feedback list
    if (saFeedback) {
      saFeedback.innerHTML = "";
      SA_QUESTIONS.forEach((q, i) => {
        const li = document.createElement("li");
        li.className = saAnswers[i] ? "sa-fb-pass" : "sa-fb-fail";
        const icon = saAnswers[i] ? "\u2705" : "\u274C";
        li.innerHTML = icon + " " + q.q;
        if (!saAnswers[i]) {
          const tip = document.createElement("span");
          tip.className = "sa-fb-tip";
          tip.textContent = q.tip;
          li.appendChild(tip);
          const link = document.createElement("a");
          link.href = "#" + q.section;
          link.className = "sa-fb-link";
          link.textContent = "See the habit \u2192";
          link.addEventListener("click", (e) => {
            e.preventDefault();
            document.getElementById(q.section)?.scrollIntoView({ behavior: "smooth", block: "start" });
          });
          li.appendChild(link);
        }
        saFeedback.appendChild(li);
      });
    }
  }

  if (saYes) saYes.addEventListener("click", () => saAnswer(true));
  if (saNo)  saNo.addEventListener("click", () => saAnswer(false));
  if (saRetake) saRetake.addEventListener("click", saStart);

  // Init
  saStart();
  // ── Back to top ──
  const btt = document.getElementById("backToTop");
  if (btt) {
    window.addEventListener("scroll", () => btt.classList.toggle("visible", window.scrollY > 400), { passive: true });
    btt.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
});
