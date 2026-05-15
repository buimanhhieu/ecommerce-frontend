import { useState, useRef, ChangeEvent, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, MapPin, Lock, Camera, Plus, Trash2, Edit2, Check, X, Eye, EyeOff, CreditCard } from 'lucide-react';
import PaymentMethodsPage from './PaymentMethodsPage';
import {
  useProfile,
  useUpdateProfile,
  useUploadAvatar,
  useAddresses,
  useAddAddress,
  useDeleteAddress,
  useUpdateAddress,
  useChangePassword,
} from '../hooks/useUser';
import { Address, AddressPayload } from '../services/userService';
import { useAuthStore } from '@/stores/authStore';

type Tab = 'profile' | 'payment' | 'addresses' | 'password';

const TABS: { id: Tab; label: string; icon: any }[] = [
  { id: 'profile', label: 'Thông tin cá nhân', icon: User },
  { id: 'payment', label: 'Ngân hàng/Thẻ', icon: CreditCard },
  { id: 'addresses', label: 'Địa chỉ của tôi', icon: MapPin },
  { id: 'password', label: 'Đổi mật khẩu', icon: Lock },
];

const EMPTY_ADDRESS: AddressPayload = {
  receiverName: '',
  phone: '',
  province: '',
  district: '',
  ward: '',
  street: '',
  default: false,
};

export default function ProfilePage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<Tab>((location.state as any)?.tab || 'profile');
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if ((location.state as any)?.tab) {
      setActiveTab((location.state as any).tab);
      // Clean up state so refresh doesn't keep forcing it if not wanted, though not strictly necessary
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // ─── Profile ────────────────────────────────────────────────────
  const { data: profile, isLoading: profileLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '' });
  const [profileDirty, setProfileDirty] = useState(false);

  const handleProfileFormChange = (field: string, value: string) => {
    setProfileForm((f) => ({ ...f, [field]: value }));
    setProfileDirty(true);
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(profileForm, { onSuccess: () => setProfileDirty(false) });
  };

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    uploadAvatar.mutate(file, {
      onSuccess: () => setAvatarPreview(null),
      onError: () => setAvatarPreview(null),
    });
    e.target.value = '';
  };

  // ─── Addresses ──────────────────────────────────────────────────
  const { data: addresses, isLoading: addressesLoading } = useAddresses();
  const addAddress = useAddAddress();
  const deleteAddress = useDeleteAddress();
  const updateAddress = useUpdateAddress();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState<AddressPayload>(EMPTY_ADDRESS);
  const [editingAddr, setEditingAddr] = useState<Address | null>(null);

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    addAddress.mutate(newAddress, {
      onSuccess: () => {
        setNewAddress(EMPTY_ADDRESS);
        setShowAddForm(false);
      },
    });
  };

  const handleUpdateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAddr) return;
    updateAddress.mutate(
      { id: editingAddr.id, payload: editingAddr },
      { onSuccess: () => setEditingAddr(null) }
    );
  };

  const inputCls = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400/40';

  // ─── Password ───────────────────────────────────────────────────
  const changePassword = useChangePassword();
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [showPw, setShowPw] = useState({ old: false, new: false, confirm: false });
  const [pwError, setPwError] = useState('');

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmNewPassword) {
      setPwError('Mật khẩu xác nhận không khớp');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwError('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }
    setPwError('');
    changePassword.mutate(
      { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword },
      { onSuccess: () => setPwForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' }) }
    );
  };

  const displayName = profile?.fullName || user?.fullName || user?.email?.split('@')[0] || 'User';
  const avatarUrl = avatarPreview || profile?.avatarUrl || user?.avatarUrl;
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-amber-50/20 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Hero Card ── */}
        <div className="relative mb-8 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 p-8 text-white shadow-xl shadow-orange-200/50 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent)]" />
          <div className="relative flex items-center gap-6">
            <div className="relative group">
              <div className="w-20 h-20 rounded-2xl border-4 border-white/40 shadow-lg overflow-hidden bg-white/20 flex items-center justify-center">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-white">{avatarInitial}</span>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadAvatar.isPending}
                className="absolute inset-0 rounded-2xl bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Thay ảnh đại diện"
              >
                {uploadAvatar.isPending ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="w-5 h-5 text-white" />
                )}
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>

            <div>
              <p className="text-xs font-medium text-white/60 uppercase tracking-widest mb-0.5">Tài khoản</p>
              <h1 className="text-2xl font-bold">{displayName}</h1>
              <p className="text-white/80 text-sm mt-0.5">{profile?.email || user?.email}</p>
              <span className="mt-2 inline-block rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold tracking-wider backdrop-blur-sm">
                {profile?.role || user?.role || 'USER'}
              </span>
            </div>
          </div>
        </div>

        {/* ── Tabs + Content ── */}
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar Tabs */}
          <div className="md:w-56 shrink-0">
            <nav className="flex md:flex-col gap-1">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 w-full text-left ${
                    activeTab === id
                      ? 'bg-orange-50 text-orange-600 shadow-sm border border-orange-100'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${activeTab === id ? 'text-orange-500' : ''}`} />
                  <span className="hidden md:block">{label}</span>
                </button>
              ))}
            </nav>
            {user?.role === 'USER' && (
              <button
                onClick={() => navigate('/become-seller')}
                className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold bg-orange-500 text-white hover:bg-orange-600 transition-colors"
              >
                Đăng ký Seller
              </button>
            )}
          </div>

          {/* Panel */}
          <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 min-h-[400px]">

            {/* ── Tab 1: Profile ── */}
            {activeTab === 'profile' && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-6">Thông tin cá nhân</h2>
                {profileLoading ? (
                  <div className="space-y-4 animate-pulse">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-12 bg-gray-100 rounded-xl" />
                    ))}
                  </div>
                ) : (
                  <form onSubmit={handleProfileSubmit} className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                      <input
                        type="email"
                        value={profile?.email || user?.email || ''}
                        disabled
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-400 cursor-not-allowed"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1.5">
                          Họ tên
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          placeholder={profile?.fullName || 'Nhập họ tên...'}
                          value={profileForm.fullName || profile?.fullName || ''}
                          onChange={(e) => handleProfileFormChange('fullName', e.target.value)}
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400/50 focus:border-orange-400 transition-all"
                        />
                      </div>
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1.5">
                          Số điện thoại
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          placeholder={profile?.phone || 'Nhập số điện thoại...'}
                          value={profileForm.phone || profile?.phone || ''}
                          onChange={(e) => handleProfileFormChange('phone', e.target.value)}
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400/50 focus:border-orange-400 transition-all"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={updateProfile.isPending || !profileDirty}
                      className="flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-200 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      {updateProfile.isPending ? (
                        <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Đang lưu...</>
                      ) : (
                        <><Check className="w-4 h-4" /> Lưu thay đổi</>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* ── Tab 2: Addresses ── */}
            {activeTab === 'addresses' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-gray-900">Địa chỉ của tôi</h2>
                  {!showAddForm && (
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 transition-colors shadow-sm"
                    >
                      <Plus className="w-4 h-4" /> Thêm địa chỉ
                    </button>
                  )}
                </div>

                {/* Add Form */}
                {showAddForm && (
                  <form onSubmit={handleAddAddress} className="mb-6 rounded-xl border border-orange-100 bg-orange-50/50 p-5 space-y-3">
                    <p className="text-sm font-semibold text-gray-800 mb-2">Địa chỉ mới</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">Người nhận *</label>
                        <input
                          required
                          placeholder="Nguyễn Văn A"
                          value={newAddress.receiverName}
                          onChange={(e) => setNewAddress((p) => ({ ...p, receiverName: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">Số điện thoại *</label>
                        <input
                          required
                          type="tel"
                          placeholder="0901234567"
                          value={newAddress.phone}
                          onChange={(e) => setNewAddress((p) => ({ ...p, phone: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">Tỉnh / Thành phố *</label>
                        <input
                          required
                          placeholder="VD: TP. Hồ Chí Minh"
                          value={newAddress.province}
                          onChange={(e) => setNewAddress((p) => ({ ...p, province: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">Quận / Huyện *</label>
                        <input
                          required
                          placeholder="VD: Quận 1"
                          value={newAddress.district}
                          onChange={(e) => setNewAddress((p) => ({ ...p, district: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">Phường / Xã *</label>
                        <input
                          required
                          placeholder="VD: Phường Bến Nghé"
                          value={newAddress.ward}
                          onChange={(e) => setNewAddress((p) => ({ ...p, ward: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">Số nhà, tên đường *</label>
                        <input
                          required
                          placeholder="VD: 123 Nguyễn Huệ"
                          value={newAddress.street}
                          onChange={(e) => setNewAddress((p) => ({ ...p, street: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2 flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="newAddrDefault"
                          checked={!!newAddress.default}
                          onChange={(e) => setNewAddress((p) => ({ ...p, default: e.target.checked }))}
                          className="rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                        />
                        <label htmlFor="newAddrDefault" className="text-xs font-medium text-gray-600">Đặt làm địa chỉ mặc định</label>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button type="submit" disabled={addAddress.isPending} className="flex items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60 transition-colors">
                        <Check className="w-3.5 h-3.5" /> {addAddress.isPending ? 'Đang lưu...' : 'Lưu địa chỉ'}
                      </button>
                      <button type="button" onClick={() => { setShowAddForm(false); setNewAddress(EMPTY_ADDRESS); }} className="flex items-center gap-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                        <X className="w-3.5 h-3.5" /> Huỷ
                      </button>
                    </div>
                  </form>
                )}

                {addressesLoading ? (
                  <div className="space-y-3 animate-pulse">{[1,2].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}</div>
                ) : !addresses || addresses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <MapPin className="w-12 h-12 text-gray-200 mb-3" />
                    <p className="text-gray-500 font-medium">Chưa có địa chỉ nào</p>
                    <p className="text-sm text-gray-400 mt-1">Thêm địa chỉ để giao hàng nhanh hơn</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <div key={addr.id} className={`rounded-xl border p-4 group transition-all ${addr.default ? 'border-orange-200 bg-orange-50/40' : 'border-gray-100 bg-gray-50/50 hover:border-orange-100 hover:bg-orange-50/30'}`}>
                        {editingAddr?.id === addr.id ? (
                          <form onSubmit={handleUpdateAddress} className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Người nhận</label>
                                <input
                                  value={editingAddr.receiverName}
                                  onChange={(e) => setEditingAddr((p) => p ? { ...p, receiverName: e.target.value } : p)}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Số điện thoại</label>
                                <input
                                  type="tel"
                                  value={editingAddr.phone}
                                  onChange={(e) => setEditingAddr((p) => p ? { ...p, phone: e.target.value } : p)}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Tỉnh / Thành phố</label>
                                <input
                                  value={editingAddr.province}
                                  onChange={(e) => setEditingAddr((p) => p ? { ...p, province: e.target.value } : p)}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Quận / Huyện</label>
                                <input
                                  value={editingAddr.district}
                                  onChange={(e) => setEditingAddr((p) => p ? { ...p, district: e.target.value } : p)}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Phường / Xã</label>
                                <input
                                  value={editingAddr.ward}
                                  onChange={(e) => setEditingAddr((p) => p ? { ...p, ward: e.target.value } : p)}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Số nhà, tên đường</label>
                                <input
                                  value={editingAddr.street}
                                  onChange={(e) => setEditingAddr((p) => p ? { ...p, street: e.target.value } : p)}
                                  className={inputCls}
                                />
                              </div>
                              <div className="sm:col-span-2 flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  id="editAddrDefault"
                                  checked={!!editingAddr.default}
                                  onChange={(e) => setEditingAddr((p) => p ? { ...p, default: e.target.checked } : p)}
                                  className="rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                                />
                                <label htmlFor="editAddrDefault" className="text-xs font-medium text-gray-600">Địa chỉ mặc định</label>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button type="submit" disabled={updateAddress.isPending} className="flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600 transition-colors">
                                <Check className="w-3 h-3" /> Lưu
                              </button>
                              <button type="button" onClick={() => setEditingAddr(null)} className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                                <X className="w-3 h-3" /> Huỷ
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2 mb-0.5">
                                <p className="font-semibold text-sm text-gray-800">{addr.receiverName}</p>
                                <span className="text-gray-400 text-xs">|</span>
                                <p className="text-sm text-gray-500">{addr.phone}</p>
                                {addr.default && (
                                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-600">Mặc định</span>
                                )}
                              </div>
                              <p className="text-sm text-gray-500">{addr.street}, {addr.ward}, {addr.district}, {addr.province}</p>
                            </div>
                            <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => setEditingAddr(addr)} aria-label="Sửa địa chỉ" className="p-1.5 rounded-lg text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors">
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => deleteAddress.mutate(addr.id)} disabled={deleteAddress.isPending} aria-label="Xoá địa chỉ" className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Tab 3: Password ── */}
            {activeTab === 'password' && (
              <div className="max-w-md">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Đổi mật khẩu</h2>
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  {[
                    { id: 'currentPassword', label: 'Mật khẩu hiện tại', key: 'old' as const },
                    { id: 'newPassword', label: 'Mật khẩu mới', key: 'new' as const },
                    { id: 'confirmNewPassword', label: 'Xác nhận mật khẩu mới', key: 'confirm' as const },
                  ].map(({ id, label, key }) => (
                    <div key={id}>
                      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                      <div className="relative">
                        <input
                          id={id}
                          type={showPw[key] ? 'text' : 'password'}
                          required
                          value={pwForm[id as keyof typeof pwForm]}
                          onChange={(e) => setPwForm((p) => ({ ...p, [id]: e.target.value }))}
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400/50 focus:border-orange-400 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw((p) => ({ ...p, [key]: !p[key] }))}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                          aria-label={showPw[key] ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        >
                          {showPw[key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  ))}

                  {pwError && (
                    <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">
                      {pwError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={changePassword.isPending}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-200 hover:bg-orange-600 disabled:opacity-60 transition-all mt-2"
                  >
                    {changePassword.isPending ? (
                      <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Đang xử lý...</>
                    ) : (
                      <><Lock className="w-4 h-4" /> Đổi mật khẩu</>
                    )}
                  </button>
                </form>
              </div>
            )}
            {/* ── Tab 4: Payment ── */}
            {activeTab === 'payment' && (
              <div className="w-full">
                <PaymentMethodsPage />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
