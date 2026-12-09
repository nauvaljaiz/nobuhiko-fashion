import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeHorizontalScrollFade } from './scrollFade.ts';

describe('computeHorizontalScrollFade', () => {
  it('hides both fades when content fits without scrolling', () => {
    assert.deepEqual(computeHorizontalScrollFade(0, 360, 320), {
      canScroll: false,
      showLeft: false,
      showRight: false,
    });
    assert.deepEqual(computeHorizontalScrollFade(0, 360, 362), {
      canScroll: false,
      showLeft: false,
      showRight: false,
    });
  });

  it('shows only right fade at initial left edge when scrollable', () => {
    assert.deepEqual(computeHorizontalScrollFade(0, 360, 620), {
      canScroll: true,
      showLeft: false,
      showRight: true,
    });
  });

  it('shows both fades when scrolled into the middle', () => {
    assert.deepEqual(computeHorizontalScrollFade(120, 360, 620), {
      canScroll: true,
      showLeft: true,
      showRight: true,
    });
  });

  it('shows only left fade when scrolled to the far right edge', () => {
    assert.deepEqual(computeHorizontalScrollFade(260, 360, 620), {
      canScroll: true,
      showLeft: true,
      showRight: false,
    });
    assert.deepEqual(computeHorizontalScrollFade(259, 360, 620), {
      canScroll: true,
      showLeft: true,
      showRight: false,
    });
  });
});
