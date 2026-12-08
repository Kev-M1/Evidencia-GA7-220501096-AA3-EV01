/**
 * Configuración de Tailwind CSS para SportZone.
 * Define la paleta de marca (verde deportivo) y la tipografía del proyecto.
 * Evidencia GA7-220501096-AA3-EV01.
 */
const colors = require('tailwindcss/colors');

module.exports = {
  // Archivos donde Tailwind busca las clases usadas (incluye los .js que generan HTML)
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        brand: colors.emerald, // paleta "brand" definida en el prototipo
        ink: '#0f172a',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
