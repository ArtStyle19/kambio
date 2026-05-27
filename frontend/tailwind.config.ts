import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      fontFamily: {
        heading: ["Space Grotesk", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        navy: {
          50: "#e8e8f0",
          100: "#c5c5db",
          200: "#9e9ec4",
          300: "#7777ad",
          400: "#5a5a9b",
          500: "#3d3d8a",
          600: "#2a2a6e",
          700: "#1c1c4d",
          800: "#101030",
          900: "#030140",
          950: "#020130",
        },
        "bcp-red": {
          50: "#fde8ea",
          100: "#f9bec3",
          200: "#f5949c",
          300: "#f16a75",
          400: "#ee404e",
          500: "#ea1627",
          600: "#cc0515",
          700: "#a60411",
          800: "#80030d",
          900: "#590209",
          950: "#3d0107",
        },
        "bcp-gold": {
          50: "#fffbe5",
          100: "#fff3b8",
          200: "#ffe98a",
          300: "#ffdd5c",
          400: "#ffcf2e",
          500: "#ffc100",
          600: "#d9a200",
          700: "#b38100",
          800: "#8c6300",
          900: "#664700",
          950: "#403000",
        },
        "bcp-teal": {
          500: "#092126",
        },
        "bcp-green": {
          500: "#05401F",
        },
        reputation: {
          seed: "#ffdd5c",
          brote: "#4ade80",
          raiz: "#38bdf8",
          tronco: "#a78bfa",
          bosque: "#ffc100",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "2xl": "1.25rem",
        "3xl": "2rem",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(242, 5, 25, 0.2)" },
          "50%": { boxShadow: "0 0 40px rgba(242, 5, 25, 0.5)" },
        },
        "holo-sweep": {
          "0%": { backgroundPosition: "200% 50%" },
          "100%": { backgroundPosition: "-200% 50%" },
        },
        "border-glow": {
          "0%, 100%": { borderColor: "rgba(242, 5, 25, 0.3)" },
          "50%": { borderColor: "rgba(242, 5, 25, 0.7)" },
        },
        "aurora-1": {
          "0%, 100%": { transform: "translate(0%, 0%) scale(1)" },
          "33%": { transform: "translate(30%, -20%) scale(1.1)" },
          "66%": { transform: "translate(-20%, 10%) scale(0.9)" },
        },
        "aurora-2": {
          "0%, 100%": { transform: "translate(0%, 0%) scale(1)" },
          "33%": { transform: "translate(-20%, 30%) scale(0.9)" },
          "66%": { transform: "translate(20%, -10%) scale(1.1)" },
        },
        "aurora-3": {
          "0%, 100%": { transform: "translate(0%, 0%) scale(1)" },
          "33%": { transform: "translate(10%, -30%) scale(1.05)" },
          "66%": { transform: "translate(-10%, 20%) scale(0.95)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out",
        "slide-up": "slide-up 0.4s ease-out",
        "scale-in": "scale-in 0.2s ease-out",
        float: "float 3s ease-in-out infinite",
        shimmer: "shimmer 2s infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "holo-sweep": "holo-sweep 8s linear infinite",
        "border-glow": "border-glow 3s ease-in-out infinite",
        "aurora-1": "aurora-1 12s ease-in-out infinite",
        "aurora-2": "aurora-2 15s ease-in-out infinite",
        "aurora-3": "aurora-3 18s ease-in-out infinite",
      },
      boxShadow: {
        "glow-red": "0 0 20px rgba(242, 5, 25, 0.3), 0 0 60px rgba(242, 5, 25, 0.1)",
        "glow-red-lg": "0 0 40px rgba(242, 5, 25, 0.4), 0 0 100px rgba(242, 5, 25, 0.15)",
        "glow-gold": "0 0 20px rgba(255, 215, 0, 0.3), 0 0 60px rgba(255, 215, 0, 0.1)",
        "glow-gold-lg": "0 0 40px rgba(255, 215, 0, 0.4), 0 0 100px rgba(255, 215, 0, 0.15)",
        "metal-card": "0 2px 6px rgba(0,0,0,0.55), 0 8px 28px rgba(0,0,0,0.6), 0 24px 72px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,215,0,0.12)",
        "metal-card-hover": "0 4px 12px rgba(0,0,0,0.65), 0 16px 48px rgba(0,0,0,0.7), 0 40px 100px rgba(0,0,0,0.5), 0 0 60px rgba(255,215,0,0.08), inset 0 1px 0 rgba(255,215,0,0.18)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
