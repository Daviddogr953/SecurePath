// Shared UI utilities
document.addEventListener("DOMContentLoaded", function () {
  const btt = document.getElementById("backToTop");
  if (!btt) return;
  window.addEventListener("scroll", () => {
    btt.classList.toggle("visible", window.scrollY > 400);
  }, { passive: true });
  btt.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
});
