export const themeEffect = function (): "dark" | "light" {
  let pref: string | null = null;
  try {
    pref = localStorage.getItem("userThemePreference");
  } catch {
    pref = null;
  }

  let mode: "dark" | "light";

  if (pref === "dark") {
    mode = "dark";
  } else if (pref === "light") {
    mode = "light";
  } else {
    const prefersDark =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    mode = prefersDark ? "dark" : "light";
  }

  document.documentElement.classList.remove("dark", "light");
  document.documentElement.classList.add(mode);

  return mode;
};
