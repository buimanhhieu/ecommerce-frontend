import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { Toaster } from 'sonner';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-secondary">
      <Header />
      <main className="flex-1 w-full max-w-[1400px] mx-auto overflow-hidden">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="top-right" richColors />
    </div>
  );
}
