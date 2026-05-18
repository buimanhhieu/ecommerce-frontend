import { useState } from 'react';
import { Wallet, ArrowUpRight, ArrowDownLeft, Clock, Building2, CheckCircle2 } from 'lucide-react';

export default function SellerWalletPage() {
  const [amount, setAmount] = useState('');
  const [bank, setBank] = useState('');
  const [accountNo, setAccountNo] = useState('');

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Đã gửi yêu cầu rút tiền!');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Quản lý Ví Marketplace</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Số dư */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-orange-100 mb-1">Tổng tiền khả dụng</p>
              <h2 className="text-4xl font-bold">12,500,000 đ</h2>
              <p className="text-sm text-orange-200 mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Có thể rút ngay
              </p>
            </div>
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Wallet className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 mb-1">Tiền đang tạm giữ (Escrow)</p>
              <h2 className="text-3xl font-bold text-gray-900">3,200,000 đ</h2>
              <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                <Clock className="w-4 h-4 text-orange-500" /> Chờ giao hàng thành công
              </p>
            </div>
            <div className="p-3 bg-orange-50 rounded-xl">
              <ArrowDownLeft className="w-8 h-8 text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rút tiền */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm lg:col-span-1">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-gray-600" />
            Yêu cầu rút tiền
          </h3>
          <form onSubmit={handleWithdraw} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Số tiền cần rút</label>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full border rounded-xl px-4 py-2" placeholder="0 đ" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Ngân hàng</label>
              <select value={bank} onChange={(e) => setBank(e.target.value)} className="w-full border rounded-xl px-4 py-2">
                <option value="">Chọn ngân hàng</option>
                <option value="vcb">Vietcombank</option>
                <option value="mbb">MB Bank</option>
                <option value="tcb">Techcombank</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Số tài khoản</label>
              <input type="text" value={accountNo} onChange={(e) => setAccountNo(e.target.value)} className="w-full border rounded-xl px-4 py-2" placeholder="Nhập STK" />
            </div>
            <button className="w-full bg-orange-500 text-white font-semibold py-3 rounded-xl hover:bg-orange-600 transition">
              Tạo Lệnh Rút
            </button>
          </form>
        </div>

        {/* Lịch sử */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Lịch sử giao dịch ví</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-xl hover:border-orange-200 transition">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-50 text-green-600 rounded-lg"><ArrowDownLeft className="w-5 h-5" /></div>
                <div>
                  <p className="font-semibold text-gray-900">Giải phóng tiền đơn hàng ORD-1234</p>
                  <p className="text-sm text-gray-500">Hôm nay, 14:30</p>
                </div>
              </div>
              <span className="font-bold text-green-600">+1,500,000 đ</span>
            </div>
            <div className="flex items-center justify-between p-4 border rounded-xl hover:border-orange-200 transition">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-50 text-red-600 rounded-lg"><ArrowUpRight className="w-5 h-5" /></div>
                <div>
                  <p className="font-semibold text-gray-900">Rút tiền về Vietcombank</p>
                  <p className="text-sm text-gray-500">Hôm qua, 09:15</p>
                </div>
              </div>
              <span className="font-bold text-gray-900">-5,000,000 đ</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
