import type { SeasonalFilterValue } from './catalogFilter';

export interface RunwayDeckEntry<T> {
  item: T;
  index: number;
  depth: number;
}

export interface SeasonEditorialCopy {
  heading: string;
  description: string;
}

/**
 * Steps the active runway look index forward or backward with safe wrap-around.
 */
export function stepRunwayIndex(currentIndex: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  const normalizedCurrent = ((currentIndex % total) + total) % total;
  return (((normalizedCurrent + delta) % total) + total) % total;
}

/**
 * Returns the ordered runway perspective queue starting with the active focal look (depth 0)
 * followed by receding background looks (depth 1..maxVisible-1) without duplicating items.
 */
export function getVisibleRunwayQueue<T>(
  items: T[],
  activeIndex: number,
  maxVisible = 4
): RunwayDeckEntry<T>[] {
  const total = items.length;
  if (total === 0 || maxVisible <= 0) return [];

  const count = Math.min(total, maxVisible);
  const start = stepRunwayIndex(activeIndex, 0, total);
  const entries: RunwayDeckEntry<T>[] = [];

  for (let depth = 0; depth < count; depth += 1) {
    const idx = (start + depth) % total;
    entries.push({
      item: items[idx],
      index: idx,
      depth,
    });
  }

  return entries;
}

/**
 * Formats a 0-based index into a two-digit editorial look number (e.g. "01", "09", "12").
 */
export function formatLookNumber(index: number): string {
  const safeNum = Math.max(1, Math.floor(index) + 1);
  return String(safeNum).padStart(2, '0');
}

/**
 * Editorial lookbook copy displayed in the upper-left corner of the Runway stage.
 */
export function getSeasonEditorialCopy(season: SeasonalFilterValue): SeasonEditorialCopy {
  switch (season) {
    case 'Sakura Spring':
      return {
        heading: 'SAKURA SPRING 2026',
        description:
          'Siluet rajut lembut dan gaun poplin organik bernuansa kelopak sakura. Dijahit presisi oleh penjahit lokal Bandung untuk keseharian yang hangat.',
      };
    case 'Autumn Kimono':
      return {
        heading: 'AUTUMN KIMONO 2026',
        description:
          'Potongan haori dan obi wrap modern dalam rona lavender, maple, serta pasir hangat yang terinspirasi ketenangan butik Kyoto.',
      };
    case 'Summer Linen Look':
      return {
        heading: 'SUMMER LINEN 2026',
        description:
          'Linen rami Jepang bernapas dan rok lipit matcha pastel dengan jatuhan ringan yang sejuk menemani hari cerah tropis.',
      };
    case 'Semua':
    default:
      return {
        heading: 'KOHARU ATELIER 2026',
        description:
          'Karya busana lokal minimalis bernuansa pastel sakura. Jelajahi setiap look runway dan tambahkan langsung busana pilihan Anda ke keranjang.',
      };
  }
}
