/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Outfit', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#164E63',
          dark: '#0e3847',
          light: '#1f6580',
        },
        secondary: {
          DEFAULT: '#0D9488',
          hover: '#0b7a70',
          light: '#ccfbf1',
        },
        accent: {
          DEFAULT: '#F59E0B',
          hover: '#d97706',
          light: '#fef3c7',
        },
        mintBg: '#F0FDFA',
        surface: '#FFFFFF',
        brandDark: '#1a1a1a',
        brandMuted: '#6b7280',
        brandBorder: '#e2e8f0',
      },
      borderRadius: {
        brand: '12px',
      },
      boxShadow: {
        brand: '0 2px 12px rgba(22, 78, 99, 0.08)',
        'brand-hover': '0 8px 24px rgba(22, 78, 99, 0.15)',
      },
    },
  },
  plugins: [],
}
