import { useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationSocket } from '@/features/notification/hooks/useNotificationSocket';
import { useConversations } from '@/features/chat/hooks/useChat';
import { useChatSocket } from '@/features/chat/hooks/useChatSocket';
import { useChatStore } from '@/stores/chatStore';
import IncomingCallNotification from '@/features/chat/components/IncomingCallNotification';
import { useVideoCall } from '@/features/chat/hooks/useVideoCall';
import VideoCallModal from '@/features/chat/components/VideoCallModal';
import AiChatWidget from '@/features/ai/components/AiChatWidget';
import { useUnreadTitle } from '@/hooks/useUnreadTitle';
import { useMyGroups } from '@/features/chat/hooks/useGroup';
import { useGroupGlobalSocket } from '@/features/chat/hooks/useGroupSocket';

function SocketMounts() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useNotificationSocket(isAuthenticated ? user?.id : undefined);
  useConversations();
  useMyGroups();         // guarded by isAuthenticated internally
  useGroupGlobalSocket(); // socket handlers — socket only connects when token exists

  return null;
}

/**
 * Handles incoming calls globally — active only when user is NOT on /chat.
 * (ChatPage mounts its own useChatSocket with call handlers.)
 * All hooks called unconditionally; rendering is conditionally skipped.
 */
function GlobalCallHandler() {
  const call = useChatStore((s) => s.call);
  const receiveCall = useChatStore((s) => s.receiveCall);
  const location = useLocation();
  const isOnChatPage = location.pathname === '/chat';

  const {
    localStream,
    remoteStream,
    answerCall,
    rejectCall,
    hangUp,
    cleanupCall,
    handleCallAnswered,
    handleSignal,
    toggleMute,
    toggleCamera,
  } = useVideoCall();

  const pendingOfferRef = useRef<RTCSessionDescriptionInit | null>(null);
  // Use ref so socket callbacks always read latest value without re-registering
  const isOnChatPageRef = useRef(isOnChatPage);
  isOnChatPageRef.current = isOnChatPage;

  // Always register socket listeners — but only act when NOT on ChatPage
  useChatSocket(null, {
    onIncomingCall: (data) => {
      if (isOnChatPageRef.current) return;
      pendingOfferRef.current = data.offer;
      receiveCall(data.conversationId, data.callId, data.callType, data.callerId, data.callerName);
    },
    onCallAnswered: (data) => {
      if (isOnChatPageRef.current) return;
      handleCallAnswered(data.answer);
    },
    onCallRejected: () => {
      if (isOnChatPageRef.current) return;
      cleanupCall();
    },
    onCallEnded: () => {
      if (isOnChatPageRef.current) return;
      cleanupCall();
    },
    onSignal: (data) => {
      if (isOnChatPageRef.current) return;
      handleSignal(data.signal as { type: string; candidate?: RTCIceCandidateInit });
    },
  });

  // Don't render any UI when ChatPage is active (it renders its own)
  if (isOnChatPage) return null;

  return (
    <>
      {call.callStatus === 'incoming' && (
        <IncomingCallNotification
          pendingOffer={pendingOfferRef.current}
          onAccept={(offer) => answerCall(offer)}
          onReject={rejectCall}
        />
      )}

      {(call.callStatus === 'calling' || call.callStatus === 'in_call') && (
        <VideoCallModal
          localStream={localStream}
          remoteStream={remoteStream}
          participantName={call.callerName || 'Người dùng'}
          callType={call.callType}
          callStatus={call.callStatus}
          isInitiator={call.isInitiator}
          onHangUp={hangUp}
          onToggleMute={toggleMute}
          onToggleCamera={toggleCamera}
        />
      )}
    </>
  );
}

export default function MainLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const location = useLocation();
  const isChatPage = location.pathname === '/chat';
  useUnreadTitle();

  return (
    <div className={`flex flex-col bg-[#FAFAFA] text-secondary ${isChatPage ? 'h-screen overflow-hidden' : 'min-h-screen'}`}>
      <SocketMounts />
      {isAuthenticated && <GlobalCallHandler />}
      <Header />
      <main className={isChatPage ? 'flex-1 overflow-hidden' : 'flex-1 w-full max-w-[1400px] mx-auto overflow-hidden'}>
        <Outlet />
      </main>
      {!isChatPage && <Footer />}
      {isAuthenticated && <AiChatWidget />}
      <Toaster position="top-right" richColors duration={2000} style={{ top: '80px' }} />
    </div>
  );
}
