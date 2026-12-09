import type { Product, ProductCategory, SeasonalCollection } from '../types/store';

export type SeasonalFilterValue = 'Semua' | SeasonalCollection;
export type CategoryFilterValue = 'Semua' | ProductCategory;

export interface SeasonalCollectionMeta {
  id: SeasonalCollection;
  title: SeasonalCollection;
  seasonLabel: string;
  tagline: string;
  swatchHex: string;
  surfaceClass: string;
}

export const SEASONAL_COLLECTIONS: SeasonalCollectionMeta[] = [
  {
    id: 'Sakura Spring',
    title: 'Sakura Spring',
    seasonLabel: '春 · Musim Semi',
    tagline: 'Rajutan lembut dan siluet manis bernuansa kelopak sakura',
    swatchHex: '#F2C6D0',
    surfaceClass: 'bg-[#FDF2F4]',
  },
  {
    id: 'Autumn Kimono',
    title: 'Autumn Kimono',
    seasonLabel: '秋 · Musim Gugur',
    tagline: 'Potongan haori dan kimono modern dalam warna hangat pastel',
    swatchHex: '#D9A79C',
    surfaceClass: 'bg-[#FAF1EE]',
  },
  {
    id: 'Summer Linen Look',
    title: 'Summer Linen Look',
    seasonLabel: '夏 · Musim Panas',
    tagline: 'Linen ringan bernapas yang sejuk untuk hari cerah',
    swatchHex: '#D8E3D5',
    surfaceClass: 'bg-[#F3F7F2]',
  },
];

const VALID_SEASONS = new Set<SeasonalCollection>([
  'Sakura Spring',
  'Autumn Kimono',
  'Summer Linen Look',
]);

export function normalizeSeasonalCollection(raw: unknown, fallbackCategory?: ProductCategory): SeasonalCollection {
  if (typeof raw === 'string' && VALID_SEASONS.has(raw as SeasonalCollection)) {
    return raw as SeasonalCollection;
  }
  if (fallbackCategory === 'Outerwear') return 'Autumn Kimono';
  if (fallbackCategory === 'Atasan' || fallbackCategory === 'Bawahan') return 'Summer Linen Look';
  return 'Sakura Spring';
}

export interface CatalogFilterCriteria {
  season: SeasonalFilterValue;
  category: CategoryFilterValue;
  query: string;
}

export function filterCatalogProducts(
  products: Product[],
  criteria: CatalogFilterCriteria
): Product[] {
  const q = criteria.query.trim().toLowerCase();

  return products.filter((product) => {
    const productSeason = normalizeSeasonalCollection(
      product.seasonalCollection,
      product.category
    );
    const matchesSeason =
      criteria.season === 'Semua' || productSeason === criteria.season;
    const matchesCategory =
      criteria.category === 'Semua' || product.category === criteria.category;
    const matchesQuery =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.fabric.toLowerCase().includes(q) ||
      product.colorName.toLowerCase().includes(q) ||
      productSeason.toLowerCase().includes(q);

    return matchesSeason && matchesCategory && matchesQuery;
  });
}

export function countProductsBySeason(
  products: Product[]
): Record<SeasonalFilterValue, number> {
  const counts: Record<SeasonalFilterValue, number> = {
    Semua: products.length,
    'Sakura Spring': 0,
    'Autumn Kimono': 0,
    'Summer Linen Look': 0,
  };

  for (const product of products) {
    const season = normalizeSeasonalCollection(
      product.seasonalCollection,
      product.category
    );
    counts[season] += 1;
  }

  return counts;
}
