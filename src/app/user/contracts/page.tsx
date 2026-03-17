"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { format } from "date-fns";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { FileText, Eye } from "lucide-react";
import UploadContractDialog from "./UploadContractDialog";

interface Contract {
  id: string;
  title: string;
  status: string;
  file_path: string;
  owner_id: string;
  created_at: string;
}

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchContracts = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/contracts");
      if (Array.isArray(response.data)) {
        setContracts(response.data);
      } else {
        // Fallback if it's wrapped
        setContracts(response.data.data || []);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Không thể tải danh sách hợp đồng");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Hợp Đồng Của Tôi</h2>
          <p className="text-muted-foreground">Quản lý các hợp đồng điện tử đã tải lên và nhận được.</p>
        </div>
        <UploadContractDialog onUploadSuccess={fetchContracts} />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="rounded-md border border-t-0 p-0 m-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tiêu đề</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      Đang tải...
                    </TableCell>
                  </TableRow>
                ) : contracts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      <div className="flex flex-col items-center justify-center text-muted-foreground space-y-2">
                        <FileText className="h-8 w-8" />
                        <p>Không tìm thấy hợp đồng nào. Hãy tải lên một hợp đồng để bắt đầu.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  contracts.map((contract) => (
                    <TableRow key={contract.id}>
                      <TableCell className="font-medium">{contract.title}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${contract.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                          {contract.status === 'COMPLETED' ? 'HOÀN THÀNH' : (contract.status === 'DRAFT' ? 'BẢN NHÁP' : (contract.status || 'CHỜ XỬ LÝ'))}
                        </span>
                      </TableCell>
                      <TableCell>
                        {format(new Date(contract.created_at), "MMM d, yyyy HH:mm")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/user/contracts/${contract.id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" /> Xem Chi Tiết
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
