"use client";

import { useState } from "react";
import api from "@/lib/axios";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Building2, Mail, Lock, UserPlus, Loader2 } from "lucide-react";

interface CreateUserDialogProps {
  onUserCreated: () => void;
}

export default function CreateUserDialog({ onUserCreated }: CreateUserDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    company_name: "",
    tax_code: "",
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await api.post("/admin/users", formData);
      toast.success("Tạo người dùng thành công");
      setIsOpen(false);
      setFormData({ company_name: "", tax_code: "", email: "", password: "" });
      onUserCreated();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Không thể tạo người dùng");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger render={
        <Button className="bg-primary hover:bg-primary/90 shadow-sm transition-all h-10 px-4">
          <UserPlus className="mr-2 h-4 w-4" />
          Thêm Người Dùng
        </Button>
      } />
      <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden gap-0 border-slate-200/60 dark:border-slate-800 shadow-lg top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="px-6 py-6 border-b bg-slate-50/50 dark:bg-slate-900/20">
            <DialogHeader className="text-left space-y-3">
              <div className="flex items-center gap-3 w-full">
                <div className="p-2.5 bg-primary/10 rounded-xl">
                  <UserPlus className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <DialogTitle className="text-xl font-bold tracking-tight text-foreground">Tạo Người Dùng Doanh Nghiệp</DialogTitle>
                  <DialogDescription className="text-sm mt-1">
                    Thêm một người dùng mới vào hệ thống. Họ có thể đăng nhập và tải tài liệu lên.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
          </div>
          
          {/* Form Content */}
          <div className="p-6 space-y-6 bg-background">
            {/* Company Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground pb-2 border-b border-slate-100 dark:border-slate-800">
                <Building2 className="h-4 w-4 text-primary" />
                Thông Tin Công Ty
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-2.5">
                  <Label htmlFor="company_name" className="text-sm font-medium text-slate-700 dark:text-slate-300">Tên Doanh Nghiệp</Label>
                  <Input
                    id="company_name"
                    placeholder="VD: Công ty TNHH Acme"
                    value={formData.company_name}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-primary/50 transition-shadow h-10"
                  />
                </div>
                <div className="space-y-2.5">
                  <Label htmlFor="tax_code" className="text-sm font-medium text-slate-700 dark:text-slate-300">Mã Số Thuế</Label>
                  <Input
                    id="tax_code"
                    placeholder="VD: 0101234567"
                    value={formData.tax_code}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-primary/50 transition-shadow h-10"
                  />
                </div>
              </div>
            </div>

            {/* Account Credentials */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground pb-2 border-b border-slate-100 dark:border-slate-800">
                <Lock className="h-4 w-4 text-primary" />
                Thông Tin Đăng Nhập
              </div>
              <div className="grid gap-5">
                <div className="space-y-2.5">
                  <Label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                    Địa Chỉ Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="tenuser@congty.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-primary/50 transition-shadow h-10"
                  />
                </div>
                <div className="space-y-2.5">
                  <Label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                    Mật Khẩu Tạm Thời
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="focus-visible:ring-primary/50 transition-shadow h-10"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t bg-slate-50/50 dark:bg-slate-900/20">
            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto shadow-sm h-10 px-6 font-medium">
                Hủy
              </Button>
              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto shadow-sm h-10 px-6 font-medium">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang tạo...
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Tạo Người Dùng
                  </>
                )}
              </Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
