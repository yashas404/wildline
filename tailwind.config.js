/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#18221C',
        card: '#212E26',
        'card-hover': '#27372D',
        borderline: '#35473C',
        'border-active': '#5E7A67',
        moss: '#638D72',
        'moss-dark': '#4E725B',
        'moss-soft': '#2A3B31',
        muted: '#93A398',
        ink: '#DCE4DC',
        p1: '#B86B66',
        p2: '#C2975B',
        p3: '#638D72',
      },
      fontFamily: {
        serif: ['Newsreader', 'Lora', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
