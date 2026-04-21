import React, { useState, useRef } from 'react';
import { X, Camera, Loader2, LogOut, Trash2 } from 'lucide-react';
import { useUpdateGroupInfo, useUploadGroupAvatar, useDeleteGroup, useLeaveGroup } from '../hooks/useGroup';
import type { Group, GroupMember } from '../types/group';

interface Props {
  group: Group;
  myMember?: GroupMember | null;
  onClose: () => void;
}

export default function GroupSettingsPanel({ group, myMember, onClose }: Props) {
  const [name, setName] = useState(group.name);
  const [description, setDescription] = useState(group.description || '');
  const [rules, setRules] = useState(group.rules || '');
  const [avatarUrl, setAvatarUrl] = useState(group.avatarUrl || '');
  const fileRef = useRef<HTMLInputElement>(null);

  const updateInfo = useUpdateGroupInfo(group.groupId);
  const uploadAvatar = useUploadGroupAvatar(group.groupId);
  const deleteGroup = useDeleteGroup();
  const leaveGroup = useLeaveGroup();

  const isOwner = myMember?.role === 'OWNER';
  const canEdit = myMember?.role === 'OWNER' || myMember?.role === 'DEPUTY';

  const handleSave = () => {
    updateInfo.mutate({ name, description, rules });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadAvatar.mutate(file, {
      onSuccess: (newUrl) => setAvatarUrl(newUrl),
    });
  };

  const handleDeleteGroup = () => {
    if (!window.confirm(`Giải tán nhóm "${group.name}"? Hành động này không thể hoàn tác.`)) return;
    deleteGroup.mutate(group.groupId, { onSuccess: onClose });
  };

  const handleLeaveGroup = () => {
    if (!window.confirm('Rời khỏi nhóm này?')) return;
    leaveGroup.mutate(group.groupId, { onSuccess: onClose });
  };

  return (
    <div className="flex flex-col h-full w-72 border-l border-gray-100 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h3 className="font-semibold text-gray-800 text-sm">Cài đặt nhóm</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Avatar */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-white text-3xl font-bold">
              {avatarUrl ? (
                <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
              ) : (
                name.charAt(0).toUpperCase()
              )}
            </div>
            {canEdit && (
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploadAvatar.isPending}
                className="absolute bottom-0 right-0 w-7 h-7 bg-orange-500 hover:bg-orange-600 rounded-full flex items-center justify-center text-white shadow transition"
              >
                {uploadAvatar.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          <p className="text-xs text-gray-500">{group.memberCount} thành viên</p>
        </div>

        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-600">Tên nhóm</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={!canEdit}
            maxLength={100}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 disabled:bg-gray-50 disabled:text-gray-400"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-600">Mô tả</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={!canEdit}
            rows={2}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 disabled:bg-gray-50 disabled:text-gray-400 resize-none"
          />
        </div>

        {/* Rules */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-600">Nội quy nhóm</label>
          <textarea
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            disabled={!canEdit}
            rows={3}
            placeholder="Nhập nội quy nhóm..."
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 disabled:bg-gray-50 disabled:text-gray-400 resize-none"
          />
        </div>

        {/* Save button */}
        {canEdit && (
          <button
            onClick={handleSave}
            disabled={updateInfo.isPending || !name.trim()}
            className="w-full py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition flex items-center justify-center gap-2"
          >
            {updateInfo.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Lưu thay đổi
          </button>
        )}

        {/* Danger zone */}
        <div className="pt-2 border-t space-y-2">
          {isOwner ? (
            <button
              onClick={handleDeleteGroup}
              disabled={deleteGroup.isPending}
              className="w-full py-2 border border-red-200 text-red-500 hover:bg-red-50 text-sm font-medium rounded-xl transition flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Giải tán nhóm
            </button>
          ) : (
            <button
              onClick={handleLeaveGroup}
              disabled={leaveGroup.isPending}
              className="w-full py-2 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium rounded-xl transition flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Rời nhóm
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
