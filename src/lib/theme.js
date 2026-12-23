(() => {
  const root = document.documentElement;
  function preference(key, options) {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return;
      const value = options.includes(saved) ? saved : JSON.parse(saved);
      if (options.includes(value)) return value;
    } catch {
      return;
    }
  }
  const themes = ['dark', 'light'];
  const theme = preference('bukubesar.theme', themes) || preference(`${root.dataset.module}.theme`, themes);
  const size = preference('bukubesar.size', ['large', 'xl']);
  const spacing = preference('bukubesar.spacing', ['roomy']);
  if (size) root.dataset.size = size;
  if (spacing) root.dataset.spacing = spacing;
  if (theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches) {
    root.dataset.theme = 'dark';
  }
})();
