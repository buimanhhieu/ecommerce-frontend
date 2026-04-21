import { useEffect, useRef, useCallback, useState } from 'react';
import { getSocket } from '@/lib/socket';
import { useAuthStore } from '@/stores/authStore';
import { useGroupCallStore } from '@/stores/groupCallStore';
import { useGroupStore } from '@/stores/groupStore';

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    {
      urls: [
        'turn:openrelay.metered.ca:80',
        'turn:openrelay.metered.ca:443',
        'turn:openrelay.metered.ca:443?transport=tcp',
      ],
      username: 'openrelayproject',
      credential: 'openrelayproject',
    },
  ],
};

export interface GroupParticipant {
  userId: string;
  name: string;
  stream: MediaStream | null;
}

export function useGroupCall() {
  const { user } = useAuthStore();
  const { startGroupCall, receiveGroupCall, joinedGroupCall, endGroupCall } = useGroupCallStore();

  const pcsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidatesRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const remoteDescsRef = useRef<Set<string>>(new Set());

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [participants, setParticipants] = useState<Record<string, GroupParticipant>>({});

  const stopLocalStream = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setLocalStream(null);
  }, []);

  const closeAllPeerConnections = useCallback(() => {
    pcsRef.current.forEach((pc) => pc.close());
    pcsRef.current.clear();
    pendingCandidatesRef.current.clear();
    remoteDescsRef.current.clear();
  }, []);

  const cleanupGroupCall = useCallback(() => {
    const { groupId, callId } = useGroupCallStore.getState();
    if (groupId && callId) {
      getSocket()?.emit('group_call_leave', { groupId, callId });
    }
    stopLocalStream();
    closeAllPeerConnections();
    setParticipants({});
    endGroupCall();
  }, [stopLocalStream, closeAllPeerConnections, endGroupCall]);

  const getLocalMedia = useCallback(async (callType: 'video' | 'audio') => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: callType === 'video',
      audio: true,
    });
    localStreamRef.current = stream;
    setLocalStream(stream);
    return stream;
  }, []);

  const buildPeerConnection = useCallback((peerId: string, peerName: string) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);
    pcsRef.current.set(peerId, pc);

    // Add all local tracks
    localStreamRef.current?.getTracks().forEach((t) => {
      pc.addTrack(t, localStreamRef.current!);
    });

    pc.onicecandidate = (e) => {
      if (!e.candidate) return;
      const { groupId, callId } = useGroupCallStore.getState();
      getSocket()?.emit('group_webrtc_signal', {
        groupId,
        callId,
        targetUserId: peerId,
        signal: { type: 'candidate', candidate: e.candidate },
      });
    };

    pc.ontrack = (e) => {
      const stream = e.streams[0];
      setParticipants((prev) => ({
        ...prev,
        [peerId]: { userId: peerId, name: prev[peerId]?.name ?? peerName, stream },
      }));
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        setParticipants((prev) => {
          const next = { ...prev };
          delete next[peerId];
          return next;
        });
        pc.close();
        pcsRef.current.delete(peerId);
      }
    };

    return pc;
  }, []);

  const flushPending = useCallback(async (peerId: string) => {
    const pc = pcsRef.current.get(peerId);
    if (!pc || !remoteDescsRef.current.has(peerId)) return;
    for (const c of pendingCandidatesRef.current.get(peerId) ?? []) {
      try { await pc.addIceCandidate(new RTCIceCandidate(c)); } catch { /* ignore */ }
    }
    pendingCandidatesRef.current.delete(peerId);
  }, []);

  // ── Initiate a new group call ──────────────────────────────────────────────
  const initiateGroupCall = useCallback(async (
    groupId: string,
    groupName: string,
    callType: 'video' | 'audio' = 'video',
  ) => {
    if (!user) return;
    const callId = crypto.randomUUID();
    await getLocalMedia(callType);
    startGroupCall(groupId, groupName, callId, callType);
    getSocket()?.emit('group_call_initiate', {
      groupId,
      callId,
      callType,
      callerName: user.fullName || user.email || 'Người dùng',
    });
  }, [user, getLocalMedia, startGroupCall]);

  // ── Join an existing group call ────────────────────────────────────────────
  const joinGroupCall = useCallback(async (
    groupId: string,
    callId: string,
    callType: 'video' | 'audio',
  ) => {
    if (!user) return;
    await getLocalMedia(callType);
    joinedGroupCall();
    getSocket()?.emit('group_call_join', {
      groupId,
      callId,
      userName: user.fullName || user.email || 'Người dùng',
    });
  }, [user, getLocalMedia, joinedGroupCall]);

  // ── Toggle audio / video ───────────────────────────────────────────────────
  const toggleMute = useCallback(() => {
    localStreamRef.current?.getAudioTracks().forEach((t) => { t.enabled = !t.enabled; });
  }, []);

  const toggleCamera = useCallback(() => {
    localStreamRef.current?.getVideoTracks().forEach((t) => { t.enabled = !t.enabled; });
  }, []);

  // ── Socket event handlers ──────────────────────────────────────────────────
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    // Another participant joined the call
    const onParticipantJoined = async (data: {
      groupId: string;
      callId: string;
      userId: string;
      userName: string;
      existingParticipants?: { userId: string; userName: string }[];
    }) => {
      const { callId, groupId, status } = useGroupCallStore.getState();
      if (data.callId !== callId || data.groupId !== groupId) return;

      if (data.userId === user?.id) {
        // We just joined — server sent us the existing participant list
        if (data.existingParticipants) {
          setParticipants({});
          data.existingParticipants.forEach((p) => {
            setParticipants((prev) => ({
              ...prev,
              [p.userId]: { userId: p.userId, name: p.userName, stream: null },
            }));
          });
        }
        return;
      }

      // Someone else joined — if we're in the call, create an offer for them
      if (status !== 'in_call') return;

      setParticipants((prev) => ({
        ...prev,
        [data.userId]: { userId: data.userId, name: data.userName, stream: null },
      }));

      const pc = buildPeerConnection(data.userId, data.userName);
      // Re-wire onicecandidate with correct group/call IDs captured now
      pc.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit('group_webrtc_signal', {
            groupId: data.groupId,
            callId: data.callId,
            targetUserId: data.userId,
            signal: { type: 'candidate', candidate: e.candidate },
          });
        }
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('group_webrtc_signal', {
        groupId: data.groupId,
        callId: data.callId,
        targetUserId: data.userId,
        signal: offer, // RTCSessionDescriptionInit already has type:'offer'
      });
    };

    // A participant left
    const onParticipantLeft = (data: { groupId: string; callId: string; userId: string }) => {
      const { callId } = useGroupCallStore.getState();
      if (data.callId !== callId) return;
      setParticipants((prev) => {
        const next = { ...prev };
        delete next[data.userId];
        return next;
      });
      const pc = pcsRef.current.get(data.userId);
      if (pc) { pc.close(); pcsRef.current.delete(data.userId); }
    };

    // Call ended by host or server
    const onCallEnded = (data: { groupId: string; callId: string }) => {
      const { callId } = useGroupCallStore.getState();
      if (data.callId !== callId) return;
      stopLocalStream();
      closeAllPeerConnections();
      setParticipants({});
      endGroupCall();
    };

    // Incoming group call notification
    const onIncomingCall = (data: {
      groupId: string;
      groupName?: string;
      callId: string;
      callType: 'video' | 'audio';
      callerId: string;
      callerName: string;
    }) => {
      if (data.callerId === user?.id) return; // don't notify yourself
      // Prefer name from server payload; fall back to local group store
      const groupName = data.groupName || useGroupStore.getState().groups[data.groupId]?.name || data.groupId;
      receiveGroupCall(
        data.groupId,
        groupName,
        data.callId,
        data.callType,
        data.callerId,
        data.callerName,
      );
    };

    type GroupSignal =
      | { type: 'offer'; sdp: string }
      | { type: 'answer'; sdp: string }
      | { type: 'candidate'; candidate: RTCIceCandidateInit };

    // WebRTC signaling between specific participants
    const onWebrtcSignal = async (data: {
      groupId: string;
      callId: string;
      fromUserId: string;
      signal: GroupSignal;
    }) => {
      const { callId, groupId } = useGroupCallStore.getState();
      if (data.callId !== callId || data.groupId !== groupId) return;

      const { fromUserId, signal } = data;

      if (signal.type === 'offer') {
        let pc = pcsRef.current.get(fromUserId);
        if (!pc) {
          const name = participants[fromUserId]?.name ?? fromUserId;
          pc = buildPeerConnection(fromUserId, name);
          pc.onicecandidate = (e) => {
            if (e.candidate) {
              socket.emit('group_webrtc_signal', {
                groupId: data.groupId,
                callId: data.callId,
                targetUserId: fromUserId,
                signal: { type: 'candidate', candidate: e.candidate },
              });
            }
          };
        }
        await pc.setRemoteDescription(new RTCSessionDescription(signal));
        remoteDescsRef.current.add(fromUserId);
        await flushPending(fromUserId);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('group_webrtc_signal', {
          groupId: data.groupId,
          callId: data.callId,
          targetUserId: fromUserId,
          signal: answer,
        });
      } else if (signal.type === 'answer') {
        const pc = pcsRef.current.get(fromUserId);
        if (!pc) return;
        await pc.setRemoteDescription(new RTCSessionDescription(signal));
        remoteDescsRef.current.add(fromUserId);
        await flushPending(fromUserId);
      } else if (signal.type === 'candidate' && signal.candidate) {
        const pc = pcsRef.current.get(fromUserId);
        if (pc && remoteDescsRef.current.has(fromUserId)) {
          try { await pc.addIceCandidate(new RTCIceCandidate(signal.candidate)); } catch { /* ignore */ }
        } else {
          const pending = pendingCandidatesRef.current.get(fromUserId) ?? [];
          pending.push(signal.candidate);
          pendingCandidatesRef.current.set(fromUserId, pending);
        }
      }
    };

    socket.on('group_call_participant_joined', onParticipantJoined);
    socket.on('group_call_participant_left', onParticipantLeft);
    socket.on('group_call_ended', onCallEnded);
    socket.on('group_incoming_call', onIncomingCall);
    socket.on('group_webrtc_signal', onWebrtcSignal);

    return () => {
      socket.off('group_call_participant_joined', onParticipantJoined);
      socket.off('group_call_participant_left', onParticipantLeft);
      socket.off('group_call_ended', onCallEnded);
      socket.off('group_incoming_call', onIncomingCall);
      socket.off('group_webrtc_signal', onWebrtcSignal);
    };
  }, [user?.id, buildPeerConnection, flushPending, stopLocalStream, closeAllPeerConnections, endGroupCall, receiveGroupCall, participants]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLocalStream();
      closeAllPeerConnections();
    };
  }, []);

  return {
    localStream,
    participants,
    initiateGroupCall,
    joinGroupCall,
    cleanupGroupCall,
    toggleMute,
    toggleCamera,
  };
}
