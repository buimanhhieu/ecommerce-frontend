import { create } from 'zustand';

export type GroupCallStatus = 'idle' | 'ringing' | 'in_call';

export interface GroupCallState {
  groupId: string | null;
  groupName: string | null;
  callId: string | null;
  callType: 'video' | 'audio';
  status: GroupCallStatus;
  callerId: string | null;
  callerName: string | null;
  isInitiator: boolean;
}

interface GroupCallStore extends GroupCallState {
  startGroupCall: (groupId: string, groupName: string, callId: string, callType: 'video' | 'audio') => void;
  receiveGroupCall: (groupId: string, groupName: string, callId: string, callType: 'video' | 'audio', callerId: string, callerName: string) => void;
  joinedGroupCall: () => void;
  endGroupCall: () => void;
}

const defaultState: GroupCallState = {
  groupId: null,
  groupName: null,
  callId: null,
  callType: 'video',
  status: 'idle',
  callerId: null,
  callerName: null,
  isInitiator: false,
};

export const useGroupCallStore = create<GroupCallStore>()((set) => ({
  ...defaultState,

  startGroupCall: (groupId, groupName, callId, callType) =>
    set({ groupId, groupName, callId, callType, status: 'in_call', callerId: null, callerName: null, isInitiator: true }),

  receiveGroupCall: (groupId, groupName, callId, callType, callerId, callerName) =>
    set((state) => {
      if (state.status === 'in_call') return state;
      if (state.callId === callId) return state;
      return { groupId, groupName, callId, callType, status: 'ringing', callerId, callerName, isInitiator: false };
    }),

  joinedGroupCall: () =>
    set((state) => ({ ...state, status: 'in_call' })),

  endGroupCall: () => set(defaultState),
}));
