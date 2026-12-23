export interface SearchEntry {
  href: string;
  title: string;
  mark: string;
  text: string;
}

export interface SearchResult {
  entry: SearchEntry;
  position: number;
}

export function compact(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function isCatalogEntry(value: unknown): value is SearchEntry {
  return (
    typeof value === 'object' &&
    value !== null &&
    'href' in value &&
    typeof value.href === 'string' &&
    /^[\w-]+\/(?:#[\w-]+)?$/.test(value.href) &&
    'title' in value &&
    typeof value.title === 'string' &&
    'mark' in value &&
    typeof value.mark === 'string' &&
    'text' in value &&
    typeof value.text === 'string'
  );
}

export function parseCatalog(json: string): SearchEntry[] | null {
  try {
    const data: unknown = JSON.parse(json);
    if (!Array.isArray(data)) return null;
    const entries = data.filter(isCatalogEntry);
    return data.length > 0 && entries.length === 0 ? null : entries;
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

export function createSearch(entries: readonly SearchEntry[], mode: 'reader' | 'catalog') {
  const limit = mode === 'reader' ? 8 : Infinity;
  const index = entries.map((entry) => {
    const text = compact(entry.text);
    return {
      entry: { ...entry, text },
      title: compact(entry.title).toLowerCase(),
      text: text.toLowerCase(),
    };
  });

  return (query: string): SearchResult[] => {
    const term = compact(query);
    if (term.length < 2) return [];
    const needle = term.toLowerCase();
    const titles: SearchResult[] = [];
    const bodies: SearchResult[] = [];
    for (const item of index) {
      const inTitle = item.title.includes(needle);
      if (!inTitle && titles.length + bodies.length >= limit) continue;
      const position = item.text.indexOf(needle);
      if (inTitle) {
        titles.push({ entry: item.entry, position: Math.max(0, position) });
        if (titles.length === limit) break;
      } else if (position >= 0) {
        bodies.push({ entry: item.entry, position });
      }
    }
    return titles.concat(bodies.slice(0, limit - titles.length));
  };
}

export function snippet({ entry, position }: SearchResult, term: string): string[] {
  const start = Math.max(0, position - 44);
  const end = start + 150;
  const text =
    (start ? '...' : '') + entry.text.slice(start, end).trim() + (end < entry.text.length ? '...' : '');
  if (!term || term.length > text.length) return [text];
  const literal = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.split(new RegExp(`(${literal})`, 'i'));
}
