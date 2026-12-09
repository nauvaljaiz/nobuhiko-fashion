export interface HorizontalScrollFadeState {
  canScroll: boolean;
  showLeft: boolean;
  showRight: boolean;
}

/**
 * Computes whether left/right horizontal scroll edge fades should be visible.
 * When content does not overflow (or within the sub-pixel threshold), both fades hide.
 */
export function computeHorizontalScrollFade(
  scrollLeft: number,
  clientWidth: number,
  scrollWidth: number,
  threshold = 2
): HorizontalScrollFadeState {
  const safeClient = Math.max(0, clientWidth);
  const safeScrollWidth = Math.max(0, scrollWidth);
  const maxScroll = safeScrollWidth - safeClient;

  if (maxScroll <= threshold) {
    return {
      canScroll: false,
      showLeft: false,
      showRight: false,
    };
  }

  const clampedLeft = Math.min(Math.max(0, scrollLeft), maxScroll);
  return {
    canScroll: true,
    showLeft: clampedLeft > threshold,
    showRight: clampedLeft < maxScroll - threshold,
  };
}
