"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import api from '@/lib/axios';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, LogIn, Lock, Mail, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const setToken = useAuthStore((state) => state.setToken);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);

      const response = await api.post('/auth/login', params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const { access_token } = response.data;
      setToken(access_token);

      toast.success('Đăng nhập thành công');

      // Use a brief timeout to let zustand persist the state
      setTimeout(() => {
        const isAdmin = useAuthStore.getState().isAdmin();
        if (isAdmin) {
          router.push('/admin/users');
        } else {
          router.push('/user/contracts');
        }
      }, 100);

    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Đăng nhập thất bại. Xin vui lòng kiểm tra lại thông tin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50 dark:bg-slate-950">
      {/* Left side - Branding/Illustration */}
      <div className="hidden lg:flex w-1/2 bg-primary/5 flex-col justify-center items-center relative overflow-hidden border-r">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full bg-grid-slate-200/50 [mask-image:linear-gradient(to_bottom,white,transparent)] dark:bg-grid-slate-800/50" />
        <div className="absolute inset-0 bg-primary/5 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        <div className="absolute top-1/4 -left-12 w-48 h-48 bg-primary/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" />
        <div className="absolute top-1/3 -right-12 w-48 h-48 bg-teal-300/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-1/3 w-48 h-48 bg-blue-300/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000" />
        
        <div className="relative z-10 max-w-md mx-auto text-center space-y-8 px-8">
          <div className="h-20 w-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 ring-1 ring-primary/20 backdrop-blur-sm">
            <ShieldCheck className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Hợp Đồng Điện Tử An Toàn
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 font-medium">
            Ký, xác minh và quản lý các thỏa thuận ràng buộc của bạn với bảo mật mật mã chuẩn doanh nghiệp.
          </p>
          
          <div className="grid grid-cols-2 gap-4 pt-8 text-left">
            <div className="bg-white/60 dark:bg-slate-900/60 p-4 rounded-xl backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
              <div className="h-8 w-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-3">
                <Lock className="h-4 w-4" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Mã hóa đầu cuối</h3>
              <p className="text-sm text-slate-500 mt-1">Tài liệu của bạn được an toàn</p>
            </div>
            <div className="bg-white/60 dark:bg-slate-900/60 p-4 rounded-xl backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
              <div className="h-8 w-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center mb-3">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Xác minh PKI</h3>
              <p className="text-sm text-slate-500 mt-1">Chữ ký được chứng minh bằng toán học</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2 text-center lg:text-left">
            <div className="lg:hidden h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Chào mừng trở lại</h2>
            <p className="text-slate-500 dark:text-slate-400">
              Nhập thông tin đăng nhập của bạn để truy cập vào cổng thông tin.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900/50 p-8 rounded-2xl shadow-sm border border-slate-200/50 dark:border-slate-800/50">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Email hoặc Tên người dùng
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="h-4 w-4" />
                    </div>
                    <Input
                      id="username"
                      type="text"
                      placeholder="admin@example.com"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className="pl-10 h-11 focus-visible:ring-primary/50 transition-shadow bg-slate-50/50 dark:bg-slate-900"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Mật khẩu
                    </Label>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="h-4 w-4" />
                    </div>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="pl-10 h-11 focus-visible:ring-primary/50 transition-shadow bg-slate-50/50 dark:bg-slate-900"
                    />
                  </div>
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={isLoading} 
                className="w-full h-11 bg-primary hover:bg-primary/90 transition-all font-medium text-sm shadow-sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang xác thực...
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Đăng nhập vào tài khoản
                  </>
                )}
              </Button>
            </form>
          </div>
          
          <p className="text-center text-sm text-slate-500">
            Bằng việc đăng nhập, bạn đồng ý với Điều khoản Dịch vụ và Chính sách Bảo mật của chúng tôi.
          </p>
        </div>
      </div>
    </div>
  );
}
