import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationSocket } from '@/features/notification/hooks/useNotificationSocket';
import { useConversations } from '@/features/chat/hooks/useChat';

function SocketMounts() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // Mount STOMP notification socket for authenticated users
  useNotificationSocket(isAuthenticated ? user?.id : undefined);

  // Mount conversations polling to keep unread count fresh
  useConversations();

  return null;
}

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-secondary">
      <SocketMounts />
      <Header />
      <main className="flex-1 w-full max-w-[1400px] mx-auto overflow-hidden">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="top-right" richColors />
    </div>
  );
}
