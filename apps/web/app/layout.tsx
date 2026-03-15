import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Blueprint - From idea to architected codebase in 60 seconds",
  description:
    "5 AI agents run in parallel to transform a plain-English product description into a fully scaffolded GitHub repo with database schemas, OpenAPI specs, and sprint-organized issues.",
  openGraph: {
    title: "Blueprint",
    description: "From idea to architected codebase in 60 seconds",
    url: "https://blueprint.zahyaziz.dev",
    siteName: "Blueprint",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blueprint",
    description: "From idea to architected codebase in 60 seconds",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased min-h-screen bg-background`}>
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
