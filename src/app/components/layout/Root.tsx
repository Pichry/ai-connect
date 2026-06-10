import { Outlet } from 'react-router';
import { Toaster } from '../ui/sonner';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function Root() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}
