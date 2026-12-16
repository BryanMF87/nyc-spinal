import "../globals.css";
import { SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION, ALLOW_INDEXING } from "@/lib/site";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: "%s" },
  description: DEFAULT_DESCRIPTION,
  icons: { icon: "/favicon.ico", apple: "/images/logo-header.png" },
  manifest: "/manifest.json",
  // Every build is noindex except the GoDaddy production deploy.
  ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
