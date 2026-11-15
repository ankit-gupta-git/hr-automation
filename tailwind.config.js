/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: "#FBFBFA",
          subtle: "#F5F5F3",
          muted: "#EFEFED",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          hover: "#F9F9F8",
          active: "#F4F4F2",
          border: "#E7E7E4",
          "border-subtle": "#EDEDEB",
        },
        charcoal: {
          900: "#121315",
          800: "#1C1D21",
          700: "#2B2D33",
          600: "#454852",
          500: "#636773",
          400: "#8B8F9C",
          300: "#B4B7C2",
          200: "#DCDDE2",
          100: "#EDEDF0",
        },
        sage: {
          900: "#1E2C22",
          800: "#2B3F31",
          700: "#364E3D",
          600: "#44624D",
          DEFAULT: "#3D5A46",
          500: "#52765E",
          400: "#70967D",
          300: "#99B6A3",
          200: "#C7D8CD",
          100: "#E4EDE7",
          50: "#F1F6F3",
        },
        amber: {
          subtle: "#FEF7EB",
          DEFAULT: "#B45309",
          border: "#FDE68A",
        },
        rose: {
          subtle: "#FDF2F2",
          DEFAULT: "#BE123C",
          border: "#FECDD3",
        },
        sky: {
          subtle: "#F0F9FF",
          DEFAULT: "#0369A1",
          border: "#BAE6FD",
        }
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.04)",
        elevated: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.04)",
        popover: "0 10px 15px -3px rgba(0, 0, 0, 0.06), 0 4px 6px -4px rgba(0, 0, 0, 0.04)",
      },
      borderRadius: {
        DEFAULT: "6px",
        sm: "4px",
        md: "6px",
        lg: "8px",
      },
    },
  },
  plugins: [],
};

