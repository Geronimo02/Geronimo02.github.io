export const PORTFOLIO_CATEGORIES = ['all', 'saas', 'demos', 'video'];

export function normalizeCategory(category) {
  const value = String(category || 'all').trim().toLowerCase();
  return PORTFOLIO_CATEGORIES.includes(value) ? value : 'all';
}

export function filterPortfolioItems(items, category) {
  const active = normalizeCategory(category);
  if (active === 'all') return [...items];
  return items.filter((item) => String(item.category || '').toLowerCase() === active);
}

export function countByCategory(items) {
  const counts = { all: items.length, saas: 0, demos: 0, video: 0 };
  for (const item of items) {
    const key = String(item.category || '').toLowerCase();
    if (Object.prototype.hasOwnProperty.call(counts, key)) {
      counts[key] += 1;
    }
  }
  return counts;
}

export function formatResultLabel(count) {
  return count === 1 ? 'Mostrando 1 proyecto' : `Mostrando ${count} proyectos`;
}
