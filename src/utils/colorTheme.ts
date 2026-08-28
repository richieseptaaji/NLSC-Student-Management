// Utility for dynamic branding color themes in Tailwind v4 and CSS variables

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export const hexToRgb = (hex: string): RGB => {
  let cleanHex = hex.replace('#', '').trim();
  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(cleanHex, 16);
  if (isNaN(num)) {
    return { r: 15, g: 118, b: 110 }; // Default teal #0f766e
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
};

export const rgbToHex = (r: number, g: number, b: number): string => {
  const clamp = (val: number) => Math.max(0, Math.min(255, Math.round(val)));
  const toHex = (val: number) => clamp(val).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

// Mix a color with white (tint) or black (shade)
export const mixColor = (base: RGB, target: RGB, weight: number): RGB => {
  // weight between 0 (all base) and 1 (all target)
  const w = Math.max(0, Math.min(1, weight));
  return {
    r: base.r * (1 - w) + target.r * w,
    g: base.g * (1 - w) + target.g * w,
    b: base.b * (1 - w) + target.b * w,
  };
};

const WHITE: RGB = { r: 255, g: 255, b: 255 };
const BLACK: RGB = { r: 15, g: 23, b: 42 }; // Rich slate black

export const generatePalette = (primaryHex: string) => {
  const baseRgb = hexToRgb(primaryHex);

  const rgb50 = mixColor(baseRgb, WHITE, 0.94);
  const rgb100 = mixColor(baseRgb, WHITE, 0.88);
  const rgb200 = mixColor(baseRgb, WHITE, 0.72);
  const rgb300 = mixColor(baseRgb, WHITE, 0.52);
  const rgb400 = mixColor(baseRgb, WHITE, 0.28);
  const rgb500 = baseRgb;
  const rgb600 = mixColor(baseRgb, BLACK, 0.12);
  const rgb700 = mixColor(baseRgb, BLACK, 0.24);
  const rgb800 = mixColor(baseRgb, BLACK, 0.40);
  const rgb900 = mixColor(baseRgb, BLACK, 0.58);
  const rgb950 = mixColor(baseRgb, BLACK, 0.75);

  return {
    50: rgbToHex(rgb50.r, rgb50.g, rgb50.b),
    100: rgbToHex(rgb100.r, rgb100.g, rgb100.b),
    200: rgbToHex(rgb200.r, rgb200.g, rgb200.b),
    300: rgbToHex(rgb300.r, rgb300.g, rgb300.b),
    400: rgbToHex(rgb400.r, rgb400.g, rgb400.b),
    500: rgbToHex(rgb500.r, rgb500.g, rgb500.b),
    600: rgbToHex(rgb600.r, rgb600.g, rgb600.b),
    700: rgbToHex(rgb700.r, rgb700.g, rgb700.b),
    800: rgbToHex(rgb800.r, rgb800.g, rgb800.b),
    900: rgbToHex(rgb900.r, rgb900.g, rgb900.b),
    950: rgbToHex(rgb950.r, rgb950.g, rgb950.b),
  };
};

/**
 * Dynamically applies the school branding theme colors across the entire application.
 * Injects CSS custom properties on :root that override the Tailwind teal palette,
 * as well as custom brand CSS variables.
 */
export const applyBrandingTheme = (primaryHex: string, secondaryHex?: string) => {
  if (typeof document === 'undefined') return;

  const validPrimary = primaryHex && primaryHex.startsWith('#') ? primaryHex : '#0f766e';
  const validSecondary = secondaryHex && secondaryHex.startsWith('#') ? secondaryHex : '#0369a1';

  const palette = generatePalette(validPrimary);
  const secPalette = generatePalette(validSecondary);

  // 1. Direct CSS properties on document.documentElement
  const root = document.documentElement;
  root.style.setProperty('--brand-primary', validPrimary);
  root.style.setProperty('--brand-secondary', validSecondary);

  // Set the Tailwind v4 color variables
  Object.entries(palette).forEach(([shade, hex]) => {
    root.style.setProperty(`--color-teal-${shade}`, hex);
  });

  // 2. High-priority style tag to ensure specificity across all elements & components
  const styleId = 'app-dynamic-branding-theme';
  let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }

  styleEl.innerHTML = `
    :root {
      --brand-primary: ${validPrimary} !important;
      --brand-primary-hover: ${palette[800]} !important;
      --brand-secondary: ${validSecondary} !important;
      --color-teal-50: ${palette[50]} !important;
      --color-teal-100: ${palette[100]} !important;
      --color-teal-200: ${palette[200]} !important;
      --color-teal-300: ${palette[300]} !important;
      --color-teal-400: ${palette[400]} !important;
      --color-teal-500: ${palette[500]} !important;
      --color-teal-600: ${palette[600]} !important;
      --color-teal-700: ${palette[700]} !important;
      --color-teal-800: ${palette[800]} !important;
      --color-teal-900: ${palette[900]} !important;
      --color-teal-950: ${palette[950]} !important;
    }

    /* Dynamic Brand Utilities */
    .brand-primary-bg {
      background-color: ${validPrimary} !important;
      color: #ffffff !important;
    }
    .brand-primary-hover:hover {
      background-color: ${palette[800]} !important;
    }
    .brand-primary-text {
      color: ${validPrimary} !important;
    }
    .brand-primary-border {
      border-color: ${palette[300]} !important;
    }
    .brand-primary-ring:focus {
      outline-color: ${validPrimary} !important;
      box-shadow: 0 0 0 2px ${palette[100]} !important;
    }
  `;
};
