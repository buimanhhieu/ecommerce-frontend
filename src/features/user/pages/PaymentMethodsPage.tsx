import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, CreditCard, Landmark, Trash2, CheckCircle2, ArrowLeft, X } from 'lucide-react';
import { useBankAccounts, useAddBankAccount, useDeleteBankAccount, useCreditCards, useDeleteCreditCard, useSendBankOtp } from '../hooks/useUser';

const PaymentMethodsPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: bankAccounts, isLoading: banksLoading } = useBankAccounts();
  const { data: creditCards, isLoading: cardsLoading } = useCreditCards();
  const addBank = useAddBankAccount();
  const sendBankOtp = useSendBankOtp();
  const deleteBank = useDeleteBankAccount();
  const deleteCard = useDeleteCreditCard();

  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [bankModalStep, setBankModalStep] = useState<1 | 2 | 3>(1);
  const [bankForm, setBankForm] = useState({
    bankName: '',
    branchName: '',
    accountNumber: '',
    accountHolderName: '',
    idCard: '', // for UI only
    isDefault: false,
    otp: '',
  });

  const handleBankFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBankModalStep(2);
  };

  const handleConfirmAddBank = () => {
    sendBankOtp.mutate(undefined, {
      onSuccess: () => {
        setBankModalStep(3);
      }
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    addBank.mutate(bankForm, {
      onSuccess: () => {
        setIsBankModalOpen(false);
        setBankModalStep(1);
        setBankForm({ bankName: '', branchName: '', accountNumber: '', accountHolderName: '', idCard: '', isDefault: false, otp: '' });
      }
    });
  };

  const closeBankModal = () => {
    setIsBankModalOpen(false);
    setTimeout(() => {
      setBankModalStep(1);
      setBankForm(p => ({ ...p, otp: '' }));
    }, 300);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 relative">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Ngân hàng & Thẻ thanh toán</h2>
          <p className="text-sm text-gray-500 mt-1">Quản lý thẻ tín dụng/ghi nợ và tài khoản ngân hàng của bạn</p>
        </div>
      </div>

      {/* ── Credit/Debit Card Section ── */}
      <div className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-orange-500" />
            Thẻ Tín Dụng / Ghi Nợ
          </h3>
          <button 
            onClick={() => navigate('/payment/add-card')} 
            className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 transition-colors shadow-sm shadow-orange-200"
          >
            <Plus className="w-4 h-4" /> Thêm thẻ mới
          </button>
        </div>

        {cardsLoading ? (
           <div className="h-24 bg-gray-50 rounded-2xl animate-pulse"></div>
        ) : !creditCards || creditCards.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 transition-all hover:bg-gray-50">
            <div className="w-16 h-16 mb-4 rounded-full bg-white shadow-sm flex items-center justify-center ring-1 ring-gray-100">
              <CreditCard className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-600 font-semibold text-sm">Bạn chưa liên kết thẻ nào</p>
            <p className="text-gray-400 text-xs mt-1">Liên kết thẻ để thanh toán nhanh chóng và an toàn hơn</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {creditCards.map(card => (
              <div key={card.id} className="relative overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white p-5 shadow-sm group transition-all hover:shadow-md hover:border-orange-200">
                <div className="absolute top-0 right-0 p-3">
                  <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => deleteCard.mutate(card.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Xóa thẻ">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-orange-100 flex items-center justify-center shrink-0">
                    <CreditCard className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-gray-900 text-lg">{card.cardBrand}</h4>
                      {card.isDefault && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-100 text-orange-700 text-[10px] font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3" /> Mặc định
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-gray-600 tracking-wide mb-0.5">**** **** **** {card.last4Digits}</p>
                    <p className="text-xs text-gray-500 uppercase font-medium">{card.cardHolderName} • {card.expiryDate}</p>
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Bank Account Section ── */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-emerald-500" />
            Tài Khoản Ngân Hàng
          </h3>
          <button 
            onClick={() => setIsBankModalOpen(true)} 
            className="flex items-center gap-1.5 rounded-xl bg-white border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Thêm tài khoản
          </button>
        </div>

        {banksLoading ? (
           <div className="h-24 bg-gray-50 rounded-2xl animate-pulse"></div>
        ) : !bankAccounts || bankAccounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 transition-all hover:bg-gray-50">
            <div className="w-16 h-16 mb-4 rounded-full bg-white shadow-sm flex items-center justify-center ring-1 ring-gray-100">
              <Landmark className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-600 font-semibold text-sm">Bạn chưa liên kết tài khoản ngân hàng</p>
            <p className="text-gray-400 text-xs mt-1">Sử dụng tài khoản ngân hàng để nhận tiền hoặc hoàn tiền</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bankAccounts.map(bank => (
              <div key={bank.id} className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5 shadow-sm group transition-all hover:shadow-md hover:border-emerald-200">
                <div className="absolute top-0 right-0 p-3">
                  <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => deleteBank.mutate(bank.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Xóa tài khoản">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-emerald-100 flex items-center justify-center shrink-0">
                    <Landmark className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-gray-900 text-lg">{bank.bankName}</h4>
                      {bank.isDefault && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3" /> Mặc định
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-gray-600 tracking-wide mb-0.5">
                      **** **** **** {bank.accountNumber.slice(-4)}
                    </p>
                    <p className="text-xs text-gray-500 uppercase font-medium">{bank.accountHolderName} {bank.branchName ? `• ${bank.branchName}` : ''}</p>
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Bank Account Modal ── */}
      {isBankModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl bg-white rounded shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center px-6 py-4 border-b border-gray-100">
              <button 
                onClick={bankModalStep === 3 ? () => setBankModalStep(2) : bankModalStep === 2 ? () => setBankModalStep(1) : closeBankModal}
                className="text-gray-400 hover:text-gray-600 transition-colors mr-3"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-medium text-gray-800">
                {bankModalStep === 1 ? 'Thêm Tài Khoản Ngân Hàng' : bankModalStep === 2 ? 'Xác Nhận Thông Tin' : 'Xác Minh OTP'}
              </h2>
            </div>

            {/* Modal Body */}
            {bankModalStep === 1 ? (
              <form onSubmit={handleBankFormSubmit} className="p-6">
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                    <label className="sm:w-1/3 text-sm text-gray-700 font-medium">Tên Ngân Hàng</label>
                    <div className="sm:w-2/3">
                      <select 
                        required
                        value={bankForm.bankName} 
                        onChange={e => setBankForm(p => ({ ...p, bankName: e.target.value }))}
                        className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-gray-400 focus:ring-0"
                      >
                        <option value="" disabled>Tên ngân hàng</option>
                        <option value="Vietcombank">Vietcombank</option>
                        <option value="VietinBank">VietinBank</option>
                        <option value="Techcombank">Techcombank</option>
                        <option value="BIDV">BIDV</option>
                        <option value="Agribank">Agribank</option>
                        <option value="MBBank">MBBank</option>
                        <option value="ACB">ACB</option>
                        <option value="Sacombank">Sacombank</option>
                        <option value="TPBank">TPBank</option>
                        <option value="VPBank">VPBank</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                    <label className="sm:w-1/3 text-sm text-gray-700 font-medium">Tên Chi Nhánh</label>
                    <div className="sm:w-2/3">
                      <input 
                        type="text"
                        value={bankForm.branchName} 
                        onChange={e => setBankForm(p => ({ ...p, branchName: e.target.value }))}
                        placeholder="Tên chi nhánh"
                        className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-gray-400 focus:ring-0"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                    <label className="sm:w-1/3 text-sm text-gray-700 font-medium">Số Tài Khoản</label>
                    <div className="sm:w-2/3">
                      <input 
                        required
                        type="text"
                        value={bankForm.accountNumber} 
                        onChange={e => setBankForm(p => ({ ...p, accountNumber: e.target.value }))}
                        placeholder="Số tài khoản"
                        className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-gray-400 focus:ring-0"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                    <label className="sm:w-1/3 text-sm text-gray-700 font-medium leading-tight">
                      Tên Đầy Đủ (Viết In<br/>Hoa, Không Dấu)
                    </label>
                    <div className="sm:w-2/3">
                      <input 
                        required
                        type="text"
                        value={bankForm.accountHolderName} 
                        onChange={e => setBankForm(p => ({ ...p, accountHolderName: e.target.value.toUpperCase() }))}
                        placeholder="Tên đầy đủ (viết in hoa, không dấu)"
                        className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-gray-400 focus:ring-0 uppercase"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                    <label className="sm:w-1/3 text-sm text-gray-700 font-medium">Số CMND</label>
                    <div className="sm:w-2/3">
                      <input 
                        type="text"
                        value={bankForm.idCard} 
                        onChange={e => setBankForm(p => ({ ...p, idCard: e.target.value }))}
                        placeholder="Số CMND"
                        className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-gray-400 focus:ring-0"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <input 
                      type="checkbox" 
                      id="isDefaultBank"
                      checked={bankForm.isDefault}
                      onChange={e => setBankForm(p => ({ ...p, isDefault: e.target.checked }))}
                      className="w-4 h-4 rounded border-gray-300 text-red-500 focus:ring-red-500 bg-gray-100" 
                    />
                    <label htmlFor="isDefaultBank" className="text-sm text-gray-700 cursor-pointer">
                      Đặt làm mặc định
                    </label>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 mt-8 pt-4">
                  <button 
                    type="button" 
                    onClick={closeBankModal}
                    className="px-6 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded transition-colors"
                  >
                    TRỞ LẠI
                  </button>
                  <button 
                    type="submit" 
                    className="px-8 py-2 text-sm font-medium text-white bg-[#ee4d2d] hover:bg-[#d73211] rounded transition-colors shadow-sm"
                  >
                    Tiếp Theo
                  </button>
                </div>
              </form>
            ) : bankModalStep === 2 ? (
              <div className="p-6">
                <div className="space-y-6">
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-sm text-gray-500 w-1/3">Tên Ngân Hàng</span>
                    <span className="text-sm text-gray-800 text-right w-2/3">{bankForm.bankName}</span>
                  </div>
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-sm text-gray-500 w-1/3">Tên Chi Nhánh</span>
                    <span className="text-sm text-gray-800 text-right w-2/3">{bankForm.branchName || '-'}</span>
                  </div>
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-sm text-gray-500 w-1/3">Số Tài Khoản</span>
                    <span className="text-sm text-gray-800 text-right w-2/3">{bankForm.accountNumber}</span>
                  </div>
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-sm text-gray-500 w-1/3">Tên Đầy Đủ (Viết In Hoa, Không Dấu)</span>
                    <span className="text-sm text-gray-800 text-right w-2/3">{bankForm.accountHolderName}</span>
                  </div>
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-sm text-gray-500 w-1/3">Số CMND</span>
                    <span className="text-sm text-gray-800 text-right w-2/3">{bankForm.idCard || '-'}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-12 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setBankModalStep(1)}
                    className="px-6 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded transition-colors"
                  >
                    SỬA
                  </button>
                  <button 
                    type="button" 
                    onClick={handleConfirmAddBank}
                    disabled={sendBankOtp.isPending}
                    className="px-8 py-2 text-sm font-medium text-white bg-[#ee4d2d] hover:bg-[#d73211] rounded disabled:opacity-70 transition-colors shadow-sm"
                  >
                    Hoàn Thành
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleVerifyOtp} className="p-6">
                <div className="flex flex-col items-center justify-center py-4 space-y-4">
                  <p className="text-sm text-gray-600 text-center max-w-sm">
                    Vui lòng nhập mã xác thực OTP gồm 6 chữ số đã được gửi đến địa chỉ Email đăng ký của bạn.
                  </p>
                  <div className="w-full max-w-xs mx-auto">
                    <input 
                      type="text" 
                      required
                      placeholder="Nhập mã OTP..."
                      maxLength={6}
                      value={bankForm.otp}
                      onChange={e => setBankForm(p => ({ ...p, otp: e.target.value }))}
                      className="w-full text-center tracking-widest text-lg font-medium rounded border border-gray-300 bg-white px-4 py-3 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 mt-8 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setBankModalStep(2)}
                    className="px-6 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded transition-colors"
                  >
                    TRỞ LẠI
                  </button>
                  <button 
                    type="submit" 
                    disabled={addBank.isPending || bankForm.otp.length < 6}
                    className="px-8 py-2 text-sm font-medium text-white bg-[#ee4d2d] hover:bg-[#d73211] rounded disabled:opacity-70 transition-colors shadow-sm"
                  >
                    Xác Nhận
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentMethodsPage;
