/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F2EDE3',
        bone: '#E7DFD2',
        ink: '#14110E',
        ember: '#D93A16',
        lime: '#C9F24D',
        clay: '#C9BBA6',
      },
      fontFamily: {
        display: ['"Archivo Black"', 'Impact', 'system-ui', 'sans-serif'],
        sans: ['"Inter Tight"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: { tightest: '-0.045em' },
      maxWidth: { page: '1560px' },
      transitionTimingFunction: { snap: 'cubic-bezier(.22,1,.36,1)' },
    },
  },
  plugins: [],
};
