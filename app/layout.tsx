import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AV Bot — Developer documentation",
    template: "%s | AV Bot Docs",
  },
  description:
    "Integrate AV Bot with your systems. Guides for WhatsApp messaging, templates, tenant authentication, and the public API.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="h-full antialiased"
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
