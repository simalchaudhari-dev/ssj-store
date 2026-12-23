import "./globals.css";
import { Ruluko, Tilt_Neon } from "next/font/google";
import { ShopProvider } from "@/lib/ShopContext";
import { THEME_INIT_SCRIPT, ThemeProvider } from "@/lib/ThemeContext";
import { ConfirmProvider } from "@/lib/ConfirmContext";
import { ToastProvider } from "@/lib/ToastContext";
import { AuthProvider } from "@/lib/AuthContext";
import { PolicyProvider } from "@/lib/PolicyContext";

// Body text: Ruluko. Headings: Tilt Neon. Self-hosted by Next.js at build time (no request to Google when a visitor opens the site).
const bodyFont = Ruluko({ subsets: ["latin"], weight: "400", variable: "--font-ruluko", display: "swap" });
const headingFont = Tilt_Neon({ subsets: ["latin"], variable: "--font-tilt-neon", display: "swap" });

export const metadata = {
  title: "JSS – Joravarmal Surajmal & Son's | Building Material & Agriculture Equipment",
  description: "Cement, steel, pipes, pumps, generators and farm machinery in Limkheda, Dahod. 50+ years of trust.",
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the init script adds the "dark" class before React hydrates
    <html lang="en" suppressHydrationWarning className={`${bodyFont.variable} ${headingFont.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider>
         <ToastProvider>
          <ConfirmProvider>
            <ShopProvider>
              <AuthProvider>
                <PolicyProvider>{children}</PolicyProvider>
              </AuthProvider>
            </ShopProvider>
          </ConfirmProvider>
         </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
