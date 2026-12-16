import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeCategory,
  filterPortfolioItems,
  countByCategory,
  formatResultLabel,
} from './portfolio.mjs';

const sample = [
  { id: 'ventify', category: 'saas' },
  { id: 'gymfly', category: 'saas' },
  { id: 'figlio', category: 'demos' },
  { id: 'celibrand', category: 'video' },
];

test('normalizeCategory falls back to all for unknown values', () => {
  assert.equal(normalizeCategory('saas'), 'saas');
  assert.equal(normalizeCategory('DEMOS'), 'demos');
  assert.equal(normalizeCategory('invalid'), 'all');
  assert.equal(normalizeCategory(''), 'all');
});

test('filterPortfolioItems returns full set for all and subset per category', () => {
  assert.equal(filterPortfolioItems(sample, 'all').length, 4);
  assert.deepEqual(
    filterPortfolioItems(sample, 'saas').map((x) => x.id),
    ['ventify', 'gymfly']
  );
  assert.deepEqual(
    filterPortfolioItems(sample, 'demos').map((x) => x.id),
    ['figlio']
  );
  assert.deepEqual(
    filterPortfolioItems(sample, 'video').map((x) => x.id),
    ['celibrand']
  );
});

test('countByCategory computes exact category totals', () => {
  assert.deepEqual(countByCategory(sample), {
    all: 4,
    saas: 2,
    demos: 1,
    video: 1,
  });
});

test('formatResultLabel handles singular and plural Spanish copy', () => {
  assert.equal(formatResultLabel(1), 'Mostrando 1 proyecto');
  assert.equal(formatResultLabel(13), 'Mostrando 13 proyectos');
});
