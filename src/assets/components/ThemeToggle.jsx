import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const storageKey = "dos.theme";

function savedTheme() {
  try {
    const value = localStorage.getItem(storageKey);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "light");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0c121c" : "#004b76");
  }, [theme]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const followSystem = () => {
      if (!savedTheme()) setTheme(preference.matches ? "dark" : "light");
    };
    const sync = (event) => {
      if (event.key === storageKey || event.key === null) {
        setTheme(savedTheme() || (preference.matches ? "dark" : "light"));
      }
    };
    preference.addEventListener("change", followSystem);
    window.addEventListener("storage", sync);
    return () => {
      preference.removeEventListener("change", followSystem);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    try { localStorage.setItem(storageKey, next); } catch { /* The toggle still works for this visit. */ }
  };
  const label = `Switch to ${theme === "dark" ? "light" : "dark"} theme`;

  return (
    <button type="button" onClick={toggle} className="icon-button" aria-label={label} aria-pressed={theme === "dark"} title={label}>
      {theme === "dark" ? <Sun size={21} aria-hidden="true" /> : <Moon size={21} aria-hidden="true" />}
    </button>
  );
}
