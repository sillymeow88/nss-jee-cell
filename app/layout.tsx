import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "NSS JEE Cell | Free JEE Mentorship & CBT Mock Tests",
  description: "Empowering JEE aspirants with free NTA-pattern mock tests, chapter-wise question banks, and student mentorship.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-grow">{children}</main>
        <footer className="bg-slate-900 text-slate-400 text-sm py-6 text-center mt-12">
          <p>© {new Date().getFullYear()} NSS JEE Cell. Free Education & Mentorship Initiative.</p>
        </footer>
      </body>
    </html>
  );
}
