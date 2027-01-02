// The one place the brand colour is set. Everything else reads it from here:
// links, buttons, the logo, the terminal highlight and the homepage scanner.
// (The files in public/ have it baked in: icon.svg, logo*.svg, og.png and the
// favicons.)
export const PRIMARY = {
  light: "#3bcebd",
  dark: "#09b7a6",
};

// Small text in the brand colour. The light theme needs a deeper teal here:
// #3bcebd on the page background is 1.8:1, and readable text needs 4.5:1.
export const PRIMARY_TEXT = {
  light: "#0a7669",
  dark: "#09b7a6",
};

export const BACKGROUND = {
  light: "#f1f3f4",
  dark: "#000000",
};

// Nextra wants its primary colour as hue / saturation / lightness
function toHsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + 6) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return [h * 60, s * 100, l * 100].map((n) => Math.round(n * 10) / 10);
}

const light = toHsl(PRIMARY_TEXT.light);
const dark = toHsl(PRIMARY_TEXT.dark);

export const NEXTRA_COLOR = {
  hue: { light: light[0], dark: dark[0] },
  saturation: { light: light[1], dark: dark[1] },
  lightness: { light: light[2], dark: dark[2] },
};

export const BRAND_CSS = `:root{--fta-brand-light:${PRIMARY.light};--fta-brand-dark:${PRIMARY.dark};--fta-brand-text-light:${PRIMARY_TEXT.light};--fta-brand-text-dark:${PRIMARY_TEXT.dark};--fta-bg-light:${BACKGROUND.light};--fta-bg-dark:${BACKGROUND.dark}}`;
