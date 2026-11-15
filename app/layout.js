import "./globals.css";
import { Shell } from "@/components/layout/Shell";

export const metadata = {
  title: "HRMS — Intelligent Recruitment Automation",
  description: "Editorial, high-precision AI-powered HR screening and recruitment management platform.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
