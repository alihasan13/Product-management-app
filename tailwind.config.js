/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0D1821',
          light: '#EFF1F3',
          green: '#4E6E5D',
          tan: '#AD8A64',
          red: '#A44A3F',
        },
      },
    },
  },
  plugins: [],
}