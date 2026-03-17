"use client";

import { useAuthStore } from "@/store/auth";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { FileSignature, LogOut } from "lucide-react";

export function TopNav() {
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileSignature className="h-6 w-6 text-primary" />
          <span className="font-bold">Hệ Thống Hợp Đồng</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium pr-2 text-foreground border-r">{user?.company_name || user?.email || user?.sub}</span>
          <span className="text-sm text-muted-foreground">{user?.role}</span>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
