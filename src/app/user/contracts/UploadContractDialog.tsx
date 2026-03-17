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
import { UploadCloud, FileText, FileUp, Loader2, X, Users } from "lucide-react";

interface UploadContractDialogProps {
  onUploadSuccess: () => void;
}

export default function UploadContractDialog({ onUploadSuccess }: UploadContractDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [emails, setEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleAddEmail = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newEmail = emailInput.trim().replace(/,$/, "");
      if (newEmail && !emails.includes(newEmail) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        setEmails([...emails, newEmail]);
        setEmailInput("");
      } else if (newEmail) {
        toast.error("Địa chỉ email không hợp lệ hoặc đã được thêm");
      }
    }
  };

  const removeEmail = (emailToRemove: string) => {
    setEmails(emails.filter(email => email !== emailToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !file) {
      toast.error("Vui lòng cung cấp tiêu đề và chọn một tệp.");
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);
    let finalEmails = [...emails];
    const pendingEmail = emailInput.trim().replace(/,$/, "");
    if (pendingEmail && !finalEmails.includes(pendingEmail) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pendingEmail)) {
      finalEmails.push(pendingEmail);
    }

    formData.append("participants", JSON.stringify(finalEmails));

    try {
      await api.post("/contracts", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Tải hợp đồng lên thành công");
      setIsOpen(false);
      setTitle("");
      setFile(null);
      setEmails([]);
      setEmailInput("");
      onUploadSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Tải hợp đồng lên thất bại");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger render={
        <Button className="bg-primary hover:bg-primary/90 shadow-sm transition-all h-10 px-4">
          <UploadCloud className="mr-2 h-4 w-4" />
          Tải Lên Hợp Đồng
        </Button>
      } />
      <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden gap-0 border-slate-200/60 dark:border-slate-800 shadow-lg top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="px-6 py-6 border-b bg-slate-50/50 dark:bg-slate-900/20">
            <DialogHeader className="text-left space-y-3">
              <div className="flex items-center gap-3 w-full">
                <div className="p-2.5 bg-primary/10 rounded-xl">
                  <UploadCloud className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <DialogTitle className="text-xl font-bold tracking-tight text-foreground">Tải Lên Hợp Đồng Mới</DialogTitle>
                  <DialogDescription className="text-sm mt-1">
                    Tải lên một tệp hợp đồng điện tử để bắt đầu quá trình ký kết.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
          </div>

          {/* Form Content */}
          <div className="p-6 space-y-6 bg-background">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground pb-2 border-b border-slate-100 dark:border-slate-800">
                <FileText className="h-4 w-4 text-primary" />
                Chi Tiết Tài Liệu
              </div>
              <div className="grid gap-5">
                <div className="space-y-2.5">
                  <Label htmlFor="title" className="text-sm font-medium text-slate-700 dark:text-slate-300">Tiêu đề hợp đồng</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Thỏa Thuận Bảo Mật 2026"
                    required
                    className="focus-visible:ring-primary/50 transition-shadow h-10"
                  />
                </div>

                <div className="space-y-2.5">
                  <Label htmlFor="participants" className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-muted-foreground" />
                    Email Người Tham Gia
                  </Label>
                  <div className="flex flex-col gap-2">
                    {emails.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {emails.map(email => (
                          <span key={email} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                            {email}
                            <button
                              type="button"
                              onClick={() => removeEmail(email)}
                              className="hover:bg-primary/20 rounded-full p-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
                              aria-label={`Remove ${email}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    <Input
                      id="participants"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      onKeyDown={handleAddEmail}
                      placeholder="Nhập email và ấn Enter hoặc phẩy"
                      className="focus-visible:ring-primary/50 transition-shadow h-10"
                    />
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Label htmlFor="file" className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <FileUp className="h-3.5 w-3.5 text-muted-foreground" />
                    Tệp Hợp Đồng (Khuyên dùng PDF)
                  </Label>
                  <Input
                    id="file"
                    type="file"
                    onChange={handleFileChange}
                    required
                    className="focus-visible:ring-primary/50 transition-shadow h-10 text-muted-foreground file:text-primary file:font-medium file:mr-4 file:py-1 file:px-3 border file:border-none file:rounded-md file:bg-primary/10 hover:file:bg-primary/20 cursor-pointer"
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
              <Button type="submit" disabled={isLoading || !file || !title} className="w-full sm:w-auto shadow-sm h-10 px-6 font-medium">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang tải lên...
                  </>
                ) : (
                  <>
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Tải Lên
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
