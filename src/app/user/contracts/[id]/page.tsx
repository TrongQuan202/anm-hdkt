"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle, FileSignature, ShieldCheck, Download, Activity } from "lucide-react";
import Link from "next/link";

interface Signature {
  id: string;
  user_id: string;
  signed_at: string;
  status: string;
}

interface Contract {
  id: string;
  title: string;
  status: string;
  file_path: string;
  owner_id: string;
  created_at: string;
}

export default function ContractDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  const [contract, setContract] = useState<Contract | null>(null);
  const [signatures, setSignatures] = useState<Signature[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigning, setIsSigning] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  const fetchContractDetails = async () => {
    setIsLoading(true);
    try {
      // Fetch all contracts and filter by ID since there's no single GET /contracts/{id} exposed yet.
      // Alternatively, assuming GET /contracts lists all that the user owns or is involved in.
      const response = await api.get("/contracts");
      const contracts = Array.isArray(response.data) ? response.data : (response.data.data || []);
      const found = contracts.find((c: Contract) => c.id === id);
      if (found) {
        setContract(found);
        // If there was an endpoint for GET signatures per contract we'd call it here.
        // For now, assume it's part of the contract object or we just show actions.
        setSignatures(found.signatures || []);
      } else {
         toast.error("Không tìm thấy hợp đồng");
         router.push("/user/contracts");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Không thể tải chi tiết hợp đồng");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchContractDetails();
    }
  }, [id]);

  const handleSign = async () => {
    setIsSigning(true);
    try {
      await api.post(`/contracts/${id}/sign`);
      toast.success("Ký hợp đồng thành công!");
      fetchContractDetails();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Ký hợp đồng thất bại");
    } finally {
      setIsSigning(false);
    }
  };

  const handleVerify = async () => {
    setIsVerifying(true);
    setVerificationResult(null);
    try {
      const response = await api.get(`/contracts/${id}/verify`);
      setVerificationResult(response.data);
      toast.success("Xác minh thành công");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Xác minh hợp đồng thất bại");
    } finally {
      setIsVerifying(false);
    }
  };


  if (isLoading) {
    return <div className="text-center py-12">Đang tải chi tiết hợp đồng...</div>;
  }

  if (!contract) {
    return null;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full">
      <div className="flex items-center gap-4">
        <Link href="/user/contracts">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{contract.title}</h2>
          <div className="flex items-center gap-2 mt-1">
             <span className="text-sm text-muted-foreground">ID: {contract.id}</span>
             <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${contract.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                {contract.status === 'COMPLETED' ? 'HOÀN THÀNH' : (contract.status === 'DRAFT' ? 'BẢN NHÁP' : (contract.status || 'CHỜ XỬ LÝ'))}
             </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
           <Card>
             <CardHeader>
               <CardTitle>Hoạt Động Ký Kết</CardTitle>
               <CardDescription>Xem xét ai đã ký hợp đồng này và trạng thái mật mã của họ.</CardDescription>
             </CardHeader>
             <CardContent>
                {signatures.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground border border-dashed rounded-md">
                    <Activity className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                    <p>Chưa có chữ ký nào được thêm vào hợp đồng này.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                         <TableHead>User ID</TableHead>
                         <TableHead>Signed At</TableHead>
                         <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                       {signatures.map((sig) => (
                         <TableRow key={sig.id}>
                           <TableCell className="font-medium text-xs font-mono">{sig.user_id}</TableCell>
                           <TableCell className="text-sm">
                             {format(new Date(sig.signed_at), "MMM d, yyyy HH:mm")}
                           </TableCell>
                           <TableCell>
                              <span className="inline-flex items-center text-xs text-green-600 font-medium">
                                <CheckCircle className="h-3 w-3 mr-1" /> HỢP LỆ
                              </span>
                           </TableCell>
                         </TableRow>
                       ))}
                    </TableBody>
                  </Table>
                )}
             </CardContent>
           </Card>

           {verificationResult && (
             <Card className="border-blue-200 bg-blue-50/50">
               <CardHeader>
                 <CardTitle className="flex items-center gap-2 text-blue-800">
                   <ShieldCheck className="h-5 w-5" /> Kết Quả Xác Minh
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <pre className="text-sm whitespace-pre-wrap font-mono bg-white p-4 rounded border text-blue-900 overflow-x-auto">
                    {JSON.stringify(verificationResult, null, 2)}
                 </pre>
               </CardContent>
             </Card>
           )}
        </div>

        <div className="space-y-6">
           <Card>
             <CardHeader>
               <CardTitle>Thao tác</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
                <Button 
                   className="w-full justify-start" 
                   onClick={handleSign} 
                   disabled={isSigning}
                >
                  <FileSignature className="mr-2 h-4 w-4" />
                  {isSigning ? "Đang áp dụng chữ ký..." : "Ký Hợp Đồng"}
                </Button>

                <Button 
                   variant="secondary" 
                   className="w-full justify-start" 
                   onClick={handleVerify}
                   disabled={isVerifying}
                >
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  {isVerifying ? "Đang xác minh..." : "Xác Minh Chữ Ký"}
                </Button>
                
                {contract.file_path && (
                  <Button variant="outline" className="w-full justify-start mt-4" onClick={() => window.open(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/${contract.file_path}`, '_blank')}>
                       <Download className="mr-2 h-4 w-4" />
                       Tải Xuống Tài Liệu
                  </Button>
                )}
             </CardContent>
           </Card>
           
           <Card>
             <CardHeader>
               <CardTitle className="text-sm">Thông tin siêu dữ liệu</CardTitle>
             </CardHeader>
             <CardContent className="text-sm space-y-2 text-muted-foreground">
               <div>
                 <span className="font-semibold text-foreground">Người tạo: </span>
                 <br/><span className="text-xs break-all">{contract.owner_id}</span>
               </div>
               <div>
                 <span className="font-semibold text-foreground">Tạo vào lúc: </span>
                 <br/>{format(new Date(contract.created_at), "MMM d, yyyy HH:mm")}
               </div>
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
