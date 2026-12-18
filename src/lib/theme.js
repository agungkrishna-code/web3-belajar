(() => {
  const root = document.documentElement;
  let dark = matchMedia("(prefers-color-scheme: dark)").matches;
  try {
    for (const name of ["size","spacing"]) {
      const value = localStorage.getItem("bukubesar."+name);
      if (value) root.dataset[name] = JSON.parse(value);
    }
    const key = root.dataset.module + ".theme";
    const saved = localStorage.getItem("bukubesar.theme") || localStorage.getItem(key);
    if (saved) dark = saved === "dark" || JSON.parse(saved) === "dark";
  } catch {}
  if (dark) root.dataset.theme = "dark";
})();
