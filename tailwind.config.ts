import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: '#0B1F3A',
        'navy-deep': '#071527',
        grass: '#2E7D46',
        chalk: '#F5F3ED',
        'stub-red': '#C23616',
        floodlight: '#F2A93B',
        gray: {
          400: '#8B93A1',
        },
      },
      fontFamily: {
        display: ['Big Shoulders Display', 'sans-serif'],
        body: ['Noto Sans KR', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
