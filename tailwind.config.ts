// tailwind.config.js
export default {
  content: [
 "./src/pages/cadastro/cadastro.tsx"
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      fontFamily: {
        roboto: ['Roboto', 'sans-serif'], 
      },
    },
  },
  plugins: [],
};
