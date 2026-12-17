(function () {
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = saved || (prefersDark ? "dark" : "light");

  document.documentElement.setAttribute("data-theme", initialTheme);

  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;

    function updateLabel(theme) {
      btn.textContent = theme === "dark" ? "☀ Light mode" : "☾ Dark mode";
      btn.setAttribute("aria-pressed", theme === "dark");
    }

    updateLabel(document.documentElement.getAttribute("data-theme"));

    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      updateLabel(next);
    });
  });
})();