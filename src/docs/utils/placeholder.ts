/**
 * Self-contained SVG placeholder images (data URLs), so stories, tests and docs need no network or
 * asset files. Colors are palette colors, like everything else.
 */
export const placeholderImage = (width: number, height: number, label = `${width}×${height}`) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<rect width="100%" height="100%" fill="oklch(0.6 0.02 245)"/>` +
      `<text x="50%" y="50%" fill="white" font-family="sans-serif" font-size="${Math.max(12, Math.round(Math.min(width, height) / 8))}" text-anchor="middle" dominant-baseline="middle">${label}</text>` +
      `</svg>`
  )}`;
