"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/tests/") && pathname !== "/tests") return null;

  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Load saved theme preference
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }

    async function checkUser() {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUserEmail(data.user.email ?? null);
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();
        setIsAdmin(profile?.role === "admin");
      } else {
        setUserEmail(null);
        setIsAdmin(false);
      }
    }
    checkUser();
  }, []);

  function toggleDarkMode() {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUserEmail(null);
    setIsAdmin(false);
    router.push("/");
  }

  return (
    <nav className="sticky top-0 z-50 bg-slate-900 text-white shadow-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">
        <Link href="/" className="flex items-center space-x-2">
          <span className="bg-blue-600 font-bold px-2.5 py-1 rounded text-sm">NSS</span>
          <span className="font-bold text-lg">JEE Cell</span>
        </Link>

        <div className="flex items-center space-x-4 text-sm font-medium">
          <Link href="/" className="hover:text-blue-400">Home</Link>
          <Link href="/about" className="hover:text-blue-400">About Us</Link>
          <Link href="/initiatives" className="hover:text-blue-400">Initiatives</Link>
          <Link href="/question-bank" className="hover:text-blue-400">Question Bank</Link>
          <Link href="/tests" className="hover:text-blue-400">Mock Tests</Link>
          <Link href="/team" className="hover:text-blue-400">Team</Link>
          <Link href="/gallery" className="hover:text-blue-400">Gallery</Link>
          <Link href="/mentorship" className="hover:text-blue-400">Mentorship</Link>

          {/* Dark Mode Toggle Button */}
          <button
            onClick={toggleDarkMode}
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1.5 rounded-md text-xs font-semibold transition"
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>

          {isAdmin && (
            <Link href="/admin" className="bg-amber-500 text-slate-950 px-3 py-1.5 rounded-md font-bold">
              Admin Panel
            </Link>
          )}

          {userEmail ? (
            <button onClick={handleLogout} className="bg-slate-700 px-3.5 py-1.5 rounded-md font-semibold">
              Logout
            </button>
          ) : (
            <Link href="/login" className="bg-blue-600 px-4 py-1.5 rounded-md font-semibold">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
