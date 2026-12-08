import type { Metadata } from "next";
import "./globals.css";

// Keep server rendering close to the primary Indian user base and the
// configured Asia-Pacific database region.
export const preferredRegion = "bom1";

export const metadata: Metadata = {
  title: { default: "Class Connect", template: "%s · Class Connect" },
  description: "Smart Teaching. Faster Feedback. Better Learning.",
  applicationName: "Class Connect",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        {children}
      </body>
    </html>
  );
}
