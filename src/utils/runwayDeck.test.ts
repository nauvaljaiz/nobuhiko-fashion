import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLookNumber,
  getSeasonEditorialCopy,
  getVisibleRunwayQueue,
  stepRunwayIndex,
} from './runwayDeck.ts';

describe('runwayDeck', () => {
  it('wraps runway index forward and backward cleanly', () => {
    assert.equal(stepRunwayIndex(0, 1, 9), 1);
    assert.equal(stepRunwayIndex(8, 1, 9), 0);
    assert.equal(stepRunwayIndex(0, -1, 9), 8);
    assert.equal(stepRunwayIndex(2, -1, 0), 0);
  });

  it('builds a non-duplicating depth queue up to maxVisible items', () => {
    const items = ['A', 'B', 'C', 'D', 'E'];
    const queue = getVisibleRunwayQueue(items, 3, 4);
    assert.deepEqual(
      queue.map((q) => ({ item: q.item, index: q.index, depth: q.depth })),
      [
        { item: 'D', index: 3, depth: 0 },
        { item: 'E', index: 4, depth: 1 },
        { item: 'A', index: 0, depth: 2 },
        { item: 'B', index: 1, depth: 3 },
      ]
    );

    const shortQueue = getVisibleRunwayQueue(['X', 'Y'], 1, 4);
    assert.deepEqual(
      shortQueue.map((q) => q.item),
      ['Y', 'X']
    );
  });

  it('formats look numbers and returns seasonal editorial copy', () => {
    assert.equal(formatLookNumber(0), '01');
    assert.equal(formatLookNumber(8), '09');
    assert.equal(formatLookNumber(15), '16');
    assert.match(getSeasonEditorialCopy('Sakura Spring').heading, /SAKURA SPRING/);
    assert.match(getSeasonEditorialCopy('Semua').heading, /KOHARU ATELIER/);
  });
});
