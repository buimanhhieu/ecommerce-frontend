import { Wallet, CheckCircle, XCircle } from 'lucide-react';

export default function AdminWalletPage() {
  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Quản lý Tài chính Marketplace</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
          <p className="text-blue-100 mb-1">Tổng tài sản hệ thống</p>
          <h2 className="text-3xl font-bold">150,000,000 đ</h2>
          <p className="text-sm text-blue-200 mt-2">Đang nằm trong ví MoMo Admin</p>
        </div>
        <div className="bg-white border rounded-2xl p-6 shadow-sm">
          <p className="text-gray-500 mb-1">Doanh thu hoa hồng (5%)</p>
          <h2 className="text-3xl font-bold text-gray-900">7,500,000 đ</h2>
          <p className="text-sm text-green-500 mt-2">+12% so với tháng trước</p>
        </div>
        <div className="bg-white border rounded-2xl p-6 shadow-sm">
          <p className="text-gray-500 mb-1">Tổng tiền chờ rút</p>
          <h2 className="text-3xl font-bold text-gray-900">1,200,000 đ</h2>
          <p className="text-sm text-orange-500 mt-2">3 lệnh đang chờ duyệt</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm mt-8">
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">Danh sách lệnh rút tiền</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-6 py-3">Mã lệnh</th>
                <th className="px-6 py-3">Cửa hàng</th>
                <th className="px-6 py-3">Số tiền</th>
                <th className="px-6 py-3">Ngân hàng</th>
                <th className="px-6 py-3 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">WD-001</td>
                <td className="px-6 py-4">Tech Store VN</td>
                <td className="px-6 py-4 font-bold text-orange-600">1,200,000 đ</td>
                <td className="px-6 py-4">
                  <p className="font-semibold text-gray-900">Vietcombank</p>
                  <p className="text-xs text-gray-500">123456789 - NGUYEN VAN A</p>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button className="inline-flex items-center gap-1 bg-green-50 text-green-600 px-3 py-1.5 rounded hover:bg-green-100 font-medium">
                    <CheckCircle className="w-4 h-4" /> Duyệt
                  </button>
                  <button className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1.5 rounded hover:bg-red-100 font-medium">
                    <XCircle className="w-4 h-4" /> Từ chối
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
