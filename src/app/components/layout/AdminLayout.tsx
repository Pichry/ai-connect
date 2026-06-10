import { LogOut, ShieldCheck } from 'lucide-react';
import { Outlet, useNavigate } from 'react-router';
import { Toaster } from '../ui/sonner';
import { clearToken, isAuthenticated } from '../../../lib/auth';

export function AdminLayout() {
  const navigate = useNavigate();
  const authed = isAuthenticated();

  function signOut() {
    clearToken();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-accent" />
            <span className="font-semibold">IBG CBC Admin</span>
          </div>
          {authed && (
            <button
              onClick={signOut}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          )}
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}
