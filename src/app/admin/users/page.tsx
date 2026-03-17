"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { format } from "date-fns";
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
import { Lock, Unlock, Users, Loader2, Building2, Mail, CalendarDays, Receipt, FileKey2 } from "lucide-react";
import CreateUserDialog from "./CreateUserDialog";

interface User {
  id: string;
  email: string;
  company_name: string;
  tax_code: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

interface PaginationInfo {
  total: number;
  page: number;
  size: number;
  pages: number;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const fetchUsers = async (page: number) => {
    setIsLoading(true);
    try {
      const response = await api.get(`/admin/users?page=${page}&size=${pageSize}`);
      const data = response.data;
      if (Array.isArray(data)) {
        setUsers(data);
        setPagination({ total: data.length, page: 1, size: data.length, pages: 1 });
      } else {
        setUsers(data.data || []);
        setPagination({
          total: data.total || 0,
          page: data.page || 1,
          size: data.size || 10,
          pages: data.pages || 1,
        });
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Không thể tải danh sách người dùng");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(currentPage);
  }, [currentPage]);

  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    try {
      const endpoint = isActive ? `/admin/users/${userId}/lock` : `/admin/users/${userId}/unlock`;
      await api.patch(endpoint);
      toast.success(`Đã ${isActive ? 'khóa' : 'mở khóa'} người dùng thành công`);
      fetchUsers(currentPage);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Thao tác thất bại");
    }
  };

  const handleIssueCertificate = async (userId: string) => {
    try {
      await toast.promise(
        api.post('/admin/certificates/issue', { user_id: userId }),
        {
          loading: 'Đang tạo và cấp chứng chỉ...',
          success: 'Cấp chứng chỉ thành công',
          error: (err: any) => err.response?.data?.detail || 'Không thể cấp chứng chỉ',
        }
      );
    } catch (error: any) {
      // Error handled by toast.promise
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full p-4 md:p-6 lg:p-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Quản Lý Người Dùng</h2>
          </div>
          <p className="text-muted-foreground text-sm ml-12">
            Quản lý người dùng doanh nghiệp, cấp quyền truy cập và trạng thái tài khoản.
          </p>
        </div>
        <div className="ml-12 sm:ml-0">
          <CreateUserDialog onUserCreated={() => fetchUsers(currentPage)} />
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="shadow-sm border-slate-200/60 dark:border-slate-800 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Công Ty</TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Mã Số Thuế</TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Email</TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Trạng Thái</TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Ngày Tạo</TableHead>
                  <TableHead className="font-semibold text-slate-600 dark:text-slate-300 text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center">
                      <div className="flex flex-col items-center justify-center text-muted-foreground space-y-3">
                        <Loader2 className="h-8 w-8 animate-spin text-primary/80" />
                        <p className="text-sm font-medium">Đang tải dữ liệu người dùng...</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : users?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-64 text-center">
                      <div className="flex flex-col items-center justify-center text-muted-foreground space-y-3">
                        <div className="h-16 w-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <Users className="h-8 w-8 text-slate-400" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-foreground">Không tìm thấy người dùng</p>
                          <p className="text-sm">Hiện không có người dùng nào trong hệ thống.</p>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  users?.map((user) => (
                    <TableRow key={user.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Building2 className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                          <span className="font-medium text-foreground">{user.company_name || 'N/A'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Receipt className="h-4 w-4" />
                          <span>{user.tax_code || 'N/A'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-4 w-4" />
                          <span>{user.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border ${user.is_active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                          : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                          }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          {user.is_active ? 'Kích hoạt' : 'Đã khóa'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <CalendarDays className="h-4 w-4" />
                          <span>{format(new Date(user.created_at), "MMM d, yyyy")}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 dark:hover:bg-indigo-500/10 dark:hover:border-indigo-500/30 transition-all"
                            onClick={() => handleIssueCertificate(user.id)}
                          >
                            <FileKey2 className="h-3.5 w-3.5 mr-1.5" /> Cấp Chứng Chỉ
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className={`h-8 transition-all ${user.is_active
                              ? 'hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 dark:hover:bg-rose-500/10 dark:hover:border-rose-500/30'
                              : 'hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 dark:hover:bg-emerald-500/10 dark:hover:border-emerald-500/30'
                              }`}
                            onClick={() => toggleUserStatus(user.id, user.is_active)}
                          >
                            {user.is_active ? (
                              <><Lock className="h-3.5 w-3.5 mr-1.5" /> Khóa</>
                            ) : (
                              <><Unlock className="h-3.5 w-3.5 mr-1.5" /> Mở khóa</>
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t bg-slate-50/30 dark:bg-slate-900/20">
              <p className="text-sm text-muted-foreground hidden sm:block">
                Hiển thị <span className="font-medium text-foreground">{users.length}</span> / <span className="font-medium text-foreground">{pagination.total}</span> người dùng
              </p>
              <div className="flex items-center space-x-2 sm:ml-auto">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-24"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1 || isLoading}
                >
                  Trước
                </Button>
                <div className="text-sm font-medium px-4 text-muted-foreground">
                  Trang {currentPage} / {pagination.pages}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-24"
                  onClick={() => setCurrentPage((p) => Math.min(pagination.pages, p + 1))}
                  disabled={currentPage === pagination.pages || isLoading}
                >
                  Sau
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}