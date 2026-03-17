import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { jwtDecode } from 'jwt-decode';

export interface UserTokenPayload {
  sub: string;
  email: string;
  company_name: string;
  role: string;
  exp: number;
}

interface AuthState {
  token: string | null;
  user: UserTokenPayload | null;
  setToken: (token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setToken: (token: string) => {
        try {
          const decoded = jwtDecode<UserTokenPayload>(token);
          set({ token, user: decoded });
          if (typeof window !== 'undefined') {
            localStorage.setItem('token', token);
          }
        } catch (error) {
          console.error('Invalid token', error);
          set({ token: null, user: null });
        }
      },
      logout: () => {
        set({ token: null, user: null });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
        }
      },
      isAuthenticated: () => {
        const { token, user } = get();
        if (!token || !user) return false;
        // Check if token is expired
        return Date.now() < user.exp * 1000;
      },
      isAdmin: () => {
        const { user } = get();
        return user?.role === 'ADMIN';
      },
    }),
    {
      name: 'auth-storage', // name of the item in the storage (must be unique)
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
);
