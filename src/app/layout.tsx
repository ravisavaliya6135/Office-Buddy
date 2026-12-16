import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaInstall } from "@/components/pwa-install";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Office Buddy — Share your Vadodara commute", template: "%s · Office Buddy" },
  description: "Free car and bike ride sharing for people travelling in the same direction across Vadodara, Gujarat.",
  applicationName: "Office Buddy",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Office Buddy",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#14251d" };

const pwaHeadScript = `
window.__pwaDeferredPrompt = null;
window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault();
  window.__pwaDeferredPrompt = e;
  window.dispatchEvent(new CustomEvent('pwa-prompt-available'));
});
`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: pwaHeadScript }} />
      </head>
      <body>
        <SiteHeader user={user ? { firstName: user.firstName, lastName: user.lastName, avatarColor: user.avatarColor } : null} />
        {children}
        <PwaInstall />
      </body>
    </html>
  );
}
