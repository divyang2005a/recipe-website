/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    screens: {
      'xs': '390px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        midnight: {
          navy: '#041A26',
          steel: '#7B9DA5',
          mist: '#C2D4D3',
          amber: '#EAA52C',
          espresso: '#2E1B12',
        },
        primary: {
          DEFAULT: '#EAA52C',
          hover: '#C98718',
          dark: '#EAA52C',
          'dark-hover': '#F2B84B',
        },
        accent: {
          DEFAULT: '#7B9DA5',
          soft: '#C2D4D3',
        },
        functional: {
          success: '#2F7D63',
          error: '#B94A34',
          warning: '#EAA52C',
          info: '#7B9DA5',
        },
        chart: {
          calories: '#EAA52C',
          protein: '#2F7D63',
          carbs: '#7B9DA5',
          fats: '#2E1B12',
          workout: '#041A26',
          water: '#7B9DA5',
        },
        brand: {
          50: '#EDF3F3',
          100: '#DCE7E7',
          200: '#C2D4D3',
          300: '#9BB7BC',
          400: '#7B9DA5',
          500: '#EAA52C',
          600: '#C98718',
          700: '#2E1B12',
          800: '#092433',
          900: '#041A26',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['DM Sans', 'Inter', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'glow-primary': '0 6px 20px -4px rgba(234, 165, 44, 0.28)',
        'glow-accent': '0 6px 20px -4px rgba(123, 157, 165, 0.28)',
        'card-light': '0 4px 18px -2px rgba(4, 26, 38, 0.08), 0 1px 4px -1px rgba(4, 26, 38, 0.04)',
        'card-dark': '0 6px 24px -2px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(123, 157, 165, 0.22)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.25s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        }
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      }
    },
  },
  plugins: [],
}
