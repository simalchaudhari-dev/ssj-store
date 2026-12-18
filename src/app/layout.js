import "./globals.css";
import { ShopProvider } from "@/lib/ShopContext";
import { THEME_INIT_SCRIPT, ThemeProvider } from "@/lib/ThemeContext";
import { ConfirmProvider } from "@/lib/ConfirmContext";
import { AuthProvider } from "@/lib/AuthContext";
import { PolicyProvider } from "@/lib/PolicyContext";

export const metadata = {
  title: "JSS – Joravarmal Surajmal & Son's | Building Material & Agriculture Equipment",
  description: "Cement, steel, pipes, pumps, generators and farm machinery in Limkheda, Dahod. 50+ years of trust.",
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the init script adds the "dark" class before React hydrates
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <ConfirmProvider>
            <ShopProvider>
              <AuthProvider>
                <PolicyProvider>{children}</PolicyProvider>
              </AuthProvider>
            </ShopProvider>
          </ConfirmProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
