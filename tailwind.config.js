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
          DEFAULT: "#FFFFFF", // Clean crisp white
          subtle: "#F8FAFC",  // Subtle light blue-gray
          muted: "#F1F5F9",
        },
        surface: {
          DEFAULT: "#FFFFFF", // White surface cards
          hover: "#F8FAFC",
          active: "#F1F5F9",
          border: "#E2E8F0",  // Slate border
          "border-subtle": "#EDF2F7",
        },
        charcoal: {
          900: "#090D16", // Jet deep black for high contrast typography
          800: "#0F172A",
          700: "#1E293B",
          600: "#334155",
          500: "#64748B",
          400: "#94A3B8",
          300: "#CBD5E1",
          200: "#E2E8F0",
          100: "#F1F5F9",
        },
        sage: {
          900: "#1E3A8A",
          800: "#1D4ED8",
          700: "#2563EB", // Vibrant Royal Blue
          600: "#3B82F6",
          DEFAULT: "#2563EB", // Primary Accent Blue
          500: "#60A5FA",
          400: "#93C5FD",
          300: "#BFDBFE",
          200: "#DBEAFE",
          100: "#EFF6FF",
          50: "#F0F7FF",
        },
        blue: {
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          300: "#93C5FD",
          400: "#60A5FA",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
          800: "#1E40AF",
          900: "#1E3A8A",
          950: "#0F172A",
        },
        amber: {
          subtle: "#FEF3C7",
          DEFAULT: "#D97706",
          border: "#FDE68A",
        },
        rose: {
          subtle: "#FFE4E6",
          DEFAULT: "#E11D48",
          border: "#FECDD3",
        },
        sky: {
          subtle: "#E0F2FE",
          DEFAULT: "#0284C7",
          border: "#BAE6FD",
        }
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "sans-serif",
        ],
        display: [
          '"Newsreader"',
          "Playfair Display",
          "Georgia",
          "Cambria",
          "serif",
        ],
        mono: [
          '"JetBrains Mono"',
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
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

