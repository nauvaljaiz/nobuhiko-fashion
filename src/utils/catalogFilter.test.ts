import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PRODUCTS } from '../data/seedCatalog';
import {
  countProductsBySeason,
  filterCatalogProducts,
  normalizeSeasonalCollection,
  SEASONAL_COLLECTIONS,
} from './catalogFilter';

test('seed catalog covers all 3 seasonal collections with balanced items', () => {
  const counts = countProductsBySeason(SEED_PRODUCTS);
  assert.equal(SEASONAL_COLLECTIONS.length, 3);
  assert.equal(counts['Sakura Spring'], 3);
  assert.equal(counts['Autumn Kimono'], 3);
  assert.equal(counts['Summer Linen Look'], 3);
  assert.equal(counts.Semua, 9);
});

test('filterCatalogProducts filters accurately by seasonal collection', () => {
  const sakura = filterCatalogProducts(SEED_PRODUCTS, {
    season: 'Sakura Spring',
    category: 'Semua',
    query: '',
  });
  assert.equal(sakura.length, 3);
  assert.ok(sakura.every((p) => p.seasonalCollection === 'Sakura Spring'));

  const autumn = filterCatalogProducts(SEED_PRODUCTS, {
    season: 'Autumn Kimono',
    category: 'Semua',
    query: '',
  });
  assert.equal(autumn.length, 3);
  assert.ok(autumn.every((p) => p.seasonalCollection === 'Autumn Kimono'));

  const summer = filterCatalogProducts(SEED_PRODUCTS, {
    season: 'Summer Linen Look',
    category: 'Semua',
    query: '',
  });
  assert.equal(summer.length, 3);
  assert.ok(summer.every((p) => p.seasonalCollection === 'Summer Linen Look'));
});

test('filterCatalogProducts combines seasonal collection, category, and search query', () => {
  const autumnDress = filterCatalogProducts(SEED_PRODUCTS, {
    season: 'Autumn Kimono',
    category: 'Dress',
    query: '',
  });
  assert.equal(autumnDress.length, 1);
  assert.equal(autumnDress[0].id, 'aki-obi-wrap-dress');

  const querySeasonMatch = filterCatalogProducts(SEED_PRODUCTS, {
    season: 'Semua',
    category: 'Semua',
    query: 'summer linen',
  });
  assert.equal(querySeasonMatch.length, 3);

  const emptyCombination = filterCatalogProducts(SEED_PRODUCTS, {
    season: 'Sakura Spring',
    category: 'Bawahan',
    query: '',
  });
  assert.equal(emptyCombination.length, 0);
});

test('normalizeSeasonalCollection safely handles missing or legacy values', () => {
  assert.equal(normalizeSeasonalCollection('Autumn Kimono'), 'Autumn Kimono');
  assert.equal(normalizeSeasonalCollection(undefined, 'Outerwear'), 'Autumn Kimono');
  assert.equal(normalizeSeasonalCollection('invalid', 'Atasan'), 'Summer Linen Look');
  assert.equal(normalizeSeasonalCollection(null, 'Dress'), 'Sakura Spring');
});
