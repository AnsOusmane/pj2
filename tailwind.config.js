/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.html",
    "./src/**/*.ts",
    "./src/index.html"
  ],

  safelist: [
    // Animations dynamiques (ajoutées via JS / Angular)
    'animate-fade-slide-up',
    'animate-fadeIn',

    // Si tu ajoutes des classes dynamiques type `w-80`, `opacity-0`, etc.
    {
      pattern: /^(w|h|max-w|max-h|min-w|min-h)-/,
    },
    {
      pattern: /^(opacity|scale|translate|rotate)-/,
    },
    {
      pattern: /^(bg|text|border)-(red|green|blue|gray|slate|emerald|yellow)/,
    }
  ],

  theme: {
    extend: {
      colors: {
        // Vert du menu assombri de 10 % (green-600 #16a34a × 0,9) — footer & figures.
        'csu-fonce': '#149343',
      },
      screens: {
        '2xl': '1536px',
        '3xl': '1800px',
        '4xl': '2200px',
        '5xl': '2560px',
        'uw': '3440px'
      },
      maxWidth: {
        '3xl': '1600px',
        '4xl': '1800px',
        '5xl': '2100px',
        'uw': '3200px'
      },
      spacing: {
        'section': '7rem',
        'section-lg': '10rem'
      },
      fontFamily: {
        // Police par défaut de tout le site (comme l'accueil) : Exo 2.
        sans: ['"Exo 2"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Ancienne police système (ex. : le « @ » des réseaux sociaux).
        systeme: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
        sharetech: ['"Share Tech"', 'sans-serif'],
        exo2: ['"Exo 2"', 'sans-serif'],
        play: ['Play', 'sans-serif'],
      },
    },
  },

  plugins: [],
};
