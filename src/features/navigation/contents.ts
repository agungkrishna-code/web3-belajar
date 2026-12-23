function headingId(section: HTMLElement, heading: HTMLElement, index: number): string {
  const slug = heading.textContent
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const base = `${section.id}-${slug || `bagian-${index + 1}`}`;
  let id = base;
  let suffix = 2;
  while (document.getElementById(id)) id = `${base}-${suffix++}`;
  return id;
}

function chapterGroups(): HTMLAnchorElement[] {
  const links: HTMLAnchorElement[] = [];
  for (const group of document.querySelectorAll('.chapter-nav .nav-group')) {
    const first = group.nextElementSibling;
    if (!(first instanceof HTMLAnchorElement) || !first.matches('.nav-link[href^="#"]')) continue;
    const link = document.createElement('a');
    link.href = first.hash;
    link.textContent = group.textContent;
    links.push(link);
  }
  return links;
}

export function renderContents(nav: HTMLElement, section: HTMLElement) {
  const headings = Array.from(section.querySelectorAll('h3')).filter((heading) => !heading.closest('.lab'));
  const links = headings.map((heading, index) => {
    if (!heading.id) heading.id = headingId(section, heading, index);
    const link = document.createElement('a');
    link.href = '#' + heading.id;
    link.textContent = heading.textContent.replace(/\s+/g, ' ').trim();
    link.dataset.target = heading.id;
    return link;
  });
  nav.replaceChildren(...(links.length ? links : chapterGroups()));

  let active = -1;
  return (limit: number) => {
    const current = headings.findLastIndex((heading) => heading.getBoundingClientRect().top <= limit);
    if (current === active) return;
    links[active]?.classList.remove('is-active');
    links[current]?.classList.add('is-active');
    active = current;
  };
}
