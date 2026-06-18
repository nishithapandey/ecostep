/**
 * PostCSS configuration for Tailwind CSS v4.
 *
 * Uses the official @tailwindcss/postcss plugin for Tailwind v4
 * and autoprefixer for cross-browser compatibility.
 *
 * @see https://tailwindcss.com/docs/installation/using-postcss
 * @module postcss.config
 */
export default {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
};
