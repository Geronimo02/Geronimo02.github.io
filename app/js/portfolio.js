import {
  normalizeCategory,
  countByCategory,
  formatResultLabel,
} from '/lib/portfolio.mjs';

const grid = document.querySelector('[data-archive-grid]');
const tabs = Array.from(document.querySelectorAll('[data-filter-tab]'));
const countEl = document.querySelector('[data-filter-count]');

if (grid && tabs.length) {
  const cards = Array.from(grid.querySelectorAll('[data-category]'));
  const items = cards.map((card) => ({ category: card.dataset.category || '' }));
  const totals = countByCategory(items);

  for (const tab of tabs) {
    const key = normalizeCategory(tab.dataset.filterTab);
    const label = tab.dataset.label || tab.textContent.trim();
    if (typeof totals[key] === 'number') {
      tab.textContent = `${label} (${totals[key]})`;
    }
  }

  const applyFilter = (rawCategory) => {
    const active = normalizeCategory(rawCategory);
    let visibleCount = 0;

    for (const card of cards) {
      const match = active === 'all' || card.dataset.category === active;
      card.hidden = !match;
      if (match) visibleCount += 1;
    }

    for (const tab of tabs) {
      const isActive = normalizeCategory(tab.dataset.filterTab) === active;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }

    if (countEl) {
      countEl.textContent = formatResultLabel(visibleCount);
    }
  };

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      applyFilter(tab.dataset.filterTab);
    });
  }

  applyFilter('all');
}
