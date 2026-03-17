"use client";

import { useAuthStore } from "@/store/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TopNav } from "@/components/TopNav";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, Shield, Key } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated()) {
      router.push("/login");
    } else if (!isAdmin()) {
      router.push("/user/contracts");
    }
  }, [isAuthenticated, isAdmin, router]);

  if (!mounted) return null;

  const navigation = [
    { name: "Người Dùng", href: "/admin/users", icon: Users },
    { name: "Khóa Gốc (Root CA)", href: "/admin/ca", icon: Shield },
    { name: "Chứng Chỉ", href: "/admin/certificates", icon: Key },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <TopNav />
      <div className="flex flex-1 container py-6 mx-auto gap-6">
        {/* Sidebar */}
        <aside className="w-64 bg-white rounded-lg border p-4 hidden md:block h-fit">
          <nav className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 w-full flex flex-col gap-4">
          {children}
        </main>
      </div>
    </div>
  );
}
