/**
 * Keeps mobile phones in a native-proportioned mobile layout even when the
 * browser's "Desktop site" toggle widens the layout viewport to ~980px and
 * zooms the page out to fit the handset screen.
 *
 * Uses standard CSS Interaction Media Features (hover/pointer) paired with
 * visualViewport scale and physical screen dimensions — no user-agent sniffing,
 * no rigid viewport lock, and zero impact on real desktops, laptops, or tablets.
 */
export function initResponsiveLayout(onLayoutChange) {
  const root = document.documentElement;
  const coarseTouch = window.matchMedia('(hover: none) and (pointer: coarse)');
  let prevMode = null;

  const sync = () => {
    const isTouchPrimary = coarseTouch.matches;
    const vw = window.innerWidth;
    const sw = window.screen?.width || 9999;
    const sh = window.screen?.height || 9999;
    const shortScreen = Math.min(sw, sh);
    const vvScale = window.visualViewport?.scale || 1;

    // Trigger proportional root scaling only on touch-primary phones rendering a
    // widened "Desktop site" layout viewport (> 900px).
    const isPhoneDesktopSite =
      isTouchPrimary && vw > 900 && (shortScreen <= 540 || (vw <= 1050 && vvScale < 0.75));

    root.classList.toggle('is-phone-desktop-mode', isPhoneDesktopSite);

    if (isPhoneDesktopSite) {
      let rawRatio = 1;
      if (vvScale > 0 && vvScale < 0.92) {
        rawRatio = 1 / vvScale;
      } else if (sw > 0 && sw < vw) {
        rawRatio = vw / Math.max(sw, 360);
      }
      if (rawRatio > 1.05) {
        const scale = Math.min(2.35, Math.max(1.15, rawRatio));
        root.style.setProperty('--mobile-zoom-scale', scale.toFixed(3));
      } else {
        root.style.removeProperty('--mobile-zoom-scale');
      }
    } else {
      root.style.removeProperty('--mobile-zoom-scale');
    }

    if (prevMode !== null && prevMode !== isPhoneDesktopSite && onLayoutChange) {
      onLayoutChange(isPhoneDesktopSite);
    }
    prevMode = isPhoneDesktopSite;
  };

  sync();
  window.addEventListener('resize', sync, { passive: true });
  window.visualViewport?.addEventListener('resize', sync, { passive: true });
  coarseTouch.addEventListener?.('change', sync);
}
