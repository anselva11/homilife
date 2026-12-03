/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          light: '#5BB8F5',
          primary: '#2498E8',
          hover: '#1B82CA',
          soft: '#F5FAFF',
          tint: '#EAF5FE',
        },
        navy: {
          DEFAULT: '#183B56',
          light: '#244F70',
          dark: '#0F273A',
        },
        surface: {
          white: '#FFFFFF',
          gray: '#F1F4F7',
        },
        slate: {
          text: '#667085',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(24, 59, 86, 0.06), 0 2px 8px -2px rgba(24, 59, 86, 0.04)',
        'card-hover': '0 16px 32px -8px rgba(24, 59, 86, 0.12), 0 4px 12px -4px rgba(36, 152, 232, 0.10)',
        search: '0 20px 50px -12px rgba(24, 59, 86, 0.16)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
