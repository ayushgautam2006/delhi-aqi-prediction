import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jbmono)', 'monospace'],
      },
      colors: {
        haze: {
          50: '#F3F4EE',
          100: '#E8EAE1',
          200: '#D6D9CC',
        },
        ink: {
          DEFAULT: '#1C231F',
          soft: '#4A544C',
          faint: '#7C877E',
        },
        // Official CPCB AQI severity scale — used as the data-color system
        // throughout the dashboard, not as decoration.
        aqi: {
          good: '#3FA34D',
          satisfactory: '#A3C853',
          moderate: '#F5C518',
          poor: '#F28C28',
          veryPoor: '#E2333F',
          severe: '#7A1E3C',
        },
      },
      backgroundImage: {
        'haze-gradient':
          'linear-gradient(180deg, #F3F4EE 0%, #E7E4D8 45%, #DCD4C2 100%)',
      },
    },
  },
  plugins: [],
};
export default config;
