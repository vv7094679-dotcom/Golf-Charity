import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GolfDraw | Play. Give. Win.",
  description: "A subscription platform combining golf performance tracking, charity fundraising, and monthly draw-based prizes. Enter your scores, support a charity, and win.",
  keywords: "golf, charity, prize draw, stableford, subscription, fundraising",
  openGraph: {
    title: "GolfDraw | Play. Give. Win.",
    description: "Golf performance meets charity impact. Enter scores, support causes, win prizes.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
