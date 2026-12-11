/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        porcelain: "#F1EEE8",
        ceramic: "#FAF8F4",
        paper: "#FAF8F4",
        mist: "#EBF1FA",
        sage: "#EBF3EE",
        sand: "#EDE7DC",
        hairline: "rgba(23, 37, 59, 0.10)",
        navy: "#17253B",
        ink: "#42526B",
        steel: "#66758C",
        royal: {
          DEFAULT: "#2563EB",
          hover: "#1D4ED8",
          soft: "#E8EFFD",
        },
        emeraldTag: {
          DEFAULT: "#16A34A",
          soft: "#E6F5EC",
          wa: "#25D366",
          live: "#22C55E",
        },
        roseTag: {
          DEFAULT: "#BE185D",
          soft: "#FCECF3",
        },
        crimsonTag: {
          DEFAULT: "#DC2626",
          soft: "#FDECEC",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Plus Jakarta Sans", "sans-serif"],
        sans: ["var(--font-body)", "Inter", "sans-serif"],
        body: ["var(--font-body)", "Inter", "sans-serif"],
      },
      backdropBlur: {
        xs: "4px",
      },
      boxShadow: {
        ceramic:
          "inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 8px 28px -8px rgba(23, 37, 59, 0.08)",
        ceramicLg:
          "inset 0 1px 0 rgba(255, 255, 255, 0.82), 0 22px 50px -14px rgba(23, 37, 59, 0.13)",
        blueGlow: "0 10px 26px -6px rgba(37, 99, 235, 0.36)",
        waGlow: "0 10px 26px -6px rgba(34, 197, 94, 0.34)",
      },
    },
  },
  plugins: [],
};
