"use client";

import { useState } from "react";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { Key } from "lucide-react";
import { format } from "date-fns";

interface CertificateResponse {
  id: string;
  user_id: string;
  serial_number: string;
  status: string;
  issued_at: string;
}

export default function CertificatesPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState("");
  const [lastIssued, setLastIssued] = useState<CertificateResponse | null>(null);

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim()) {
      toast.error("Vui lòng nhập ID người dùng");
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post("/admin/certificates/issue", { user_id: userId.trim() });
      setLastIssued(response.data);
      toast.success("Cấp chứng chỉ thành công!");
      setUserId("");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Không thể cấp chứng chỉ");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Chứng Chỉ</h2>
          <p className="text-muted-foreground">Cấp chứng chỉ hệ thống cho những người dùng công ty đã được xác minh.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Cấp Chứng Chỉ</CardTitle>
            <CardDescription>
              Cung cấp chính xác ID Người dùng để tạo và liên kết cặp khóa.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleIssue}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="userId">ID Người dùng (UUID)</Label>
                <Input
                  id="userId"
                  placeholder="VD: 123e4567-e89b-12d3..."
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                <Key className="mr-2 h-4 w-4" />
                {isLoading ? "Đang cấp..." : "Cấp Chứng Chỉ"}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {lastIssued && (
          <Card className="bg-slate-50 border-slate-200">
            <CardHeader>
              <CardTitle className="text-slate-800">Vừa Được Cấp</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs text-slate-500">ID Chứng Chỉ</Label>
                <p className="text-sm font-medium break-all">{lastIssued.id}</p>
              </div>
              <div>
                <Label className="text-xs text-slate-500">ID Người dùng</Label>
                <p className="text-sm font-medium break-all">{lastIssued.user_id}</p>
              </div>
              <div>
                <Label className="text-xs text-slate-500">Số Sê-ri</Label>
                <p className="text-sm font-medium font-mono truncate" title={lastIssued.serial_number}>
                  {lastIssued.serial_number}
                </p>
              </div>
              <div>
                <Label className="text-xs text-slate-500">Trạng Thái & Thời Gian</Label>
                <p className="text-sm font-medium flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">
                    {lastIssued.status}
                  </span>
                  <span className="text-slate-600 text-xs">
                    {format(new Date(lastIssued.issued_at), "MMM d, yyyy HH:mm:ss")}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
