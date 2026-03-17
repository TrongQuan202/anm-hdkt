"use client";

import { useState } from "react";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface RootCA {
  id: string;
  name: string;
  public_key: string;
  created_at: string;
}

export default function RootCAPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [rootCa, setRootCa] = useState<RootCA | null>(null);

  const generateCA = async () => {
    setIsLoading(true);
    try {
      const response = await api.post("/admin/ca/generate");
      setRootCa(response.data);
      toast.success("Khởi tạo Khóa gốc thành công!");
    } catch (error: any) {
       toast.error(error.response?.data?.detail || "Không thể khởi tạo Khóa gốc (Root CA)");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Khóa gốc (Root CA)</h2>
          <p className="text-muted-foreground">Quản lý trung tâm cấp phát danh tính của hệ thống.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Trạng Thái Khóa Gốc</CardTitle>
          <CardDescription>
            Khóa gốc được yêu cầu để cấp chứng chỉ cá nhân cho người dùng của công ty.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rootCa ? (
             <div className="rounded-md bg-green-50 p-4 border border-green-200">
               <div className="flex items-center gap-3">
                 <ShieldCheck className="h-6 w-6 text-green-600" />
                 <div>
                    <h3 className="font-semibold text-green-900">Khóa Gốc Đang Hoạt Động</h3>
                    <p className="text-sm text-green-700 mt-1">
                      {rootCa.name} (Ngày Tạo: {format(new Date(rootCa.created_at), "MMM d, yyyy HH:mm")})
                    </p>
                 </div>
               </div>
               <div className="mt-4 text-xs font-mono bg-green-100 p-2 rounded text-green-900 break-all border border-green-300">
                 {rootCa.public_key}
               </div>
             </div>
          ) : (
            <div className="rounded-md bg-yellow-50 p-4 border border-yellow-200">
               <div className="flex items-center gap-3">
                 <ShieldAlert className="h-6 w-6 text-yellow-600" />
                 <div>
                    <h3 className="font-semibold text-yellow-900">Không tìm thấy Khóa Gốc trong Phiên Hiện Tại</h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      Nếu hệ thống chưa có Khóa Gốc, bạn phải tạo một khóa trước khi cấp chứng chỉ người dùng.
                    </p>
                 </div>
               </div>
             </div>
          )}
        </CardContent>
        <CardFooter className="border-t pt-6">
          <Button onClick={generateCA} disabled={isLoading} className="w-full sm:w-auto">
             {isLoading ? "Đang tạo..." : "Tạo Khóa Gốc Mới"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
