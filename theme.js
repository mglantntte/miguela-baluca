(function () {
    const storageKey = "miguela-theme";
    const root = document.documentElement;

    function applyTheme(theme) {
        const isDark = theme === "dark";
        root.dataset.theme = isDark ? "dark" : "light";
        if (document.body) {
            document.body.classList.toggle("dark", isDark);
        }
        window.dispatchEvent(new CustomEvent("portfolio-theme-change", {
            detail: { theme: isDark ? "dark" : "light" }
        }));
    }

    window.setPortfolioTheme = function (theme) {
        const normalizedTheme = theme === "dark" ? "dark" : "light";
        localStorage.setItem(storageKey, normalizedTheme);
        applyTheme(normalizedTheme);
    };

    window.addEventListener("storage", function (event) {
        if (event.key === storageKey || event.key === null) {
            applyTheme(event.newValue === "dark" ? "dark" : "light");
        }
    });

    applyTheme(localStorage.getItem(storageKey));
    if (!document.body) {
        document.addEventListener("DOMContentLoaded", function () {
            applyTheme(localStorage.getItem(storageKey));
        }, { once: true });
    }
})();
