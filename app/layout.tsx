import type { Metadata } from "next";
import "./globals.css";
import ApolloProvider from "@/app/lib/provider/ApolloProvider"
// import { Geist, Geist_Mono } from "next/font/google";
// import Navbar from "@/shared/navbar";
// import Footer from "@/shared/footer";

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

export const metadata: Metadata = {
  title: "Chowdeck",
  description: "A multi-vendor food ordering and delivery platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
       <ApolloProvider> {children}</ApolloProvider>
      </body>
    </html>
  );
}
