import { useState } from 'react';
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, useUploadProductImages } from '@/features/product/hooks/useProducts';
import { useCategories } from '@/features/product/hooks/useCategories';
import { formatPrice } from '@/utils/format';
import { Plus, Pencil, Trash2, Upload, X, Package } from 'lucide-react';
import { toast } from 'sonner';
import EmptyState from '@/components/common/EmptyState';
import type { Product, CreateProductPayload, UpdateProductPayload } from '@/types/api.types';

export default function SellerProductsPage() {
  const [page, _setPage] = useState(0);
  const { data, isLoading } = useProducts({ page, size: 20 });
  const { data: categories } = useCategories();
  const { mutate: createProduct, isPending: isCreating } = useCreateProduct();
  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct();
  const { mutate: deleteProduct } = useDeleteProduct();
  const { mutate: uploadImages } = useUploadProductImages();

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<CreateProductPayload>({
    name: '',
    description: '',
    price: 0,
    stockQuantity: 0,
    categoryId: '',
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  const openCreate = () => {
    setEditingProduct(null);
    setForm({ name: '', description: '', price: 0, stockQuantity: 0, categoryId: '' });
    setImageFiles([]);
    setShowModal(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stockQuantity: product.stockQuantity,
      categoryId: product.categoryId,
    });
    setImageFiles([]);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      const payload: UpdateProductPayload = { ...form };
      updateProduct(
        { id: editingProduct.id, payload },
        {
          onSuccess: () => {
            toast.success('Cập nhật sản phẩm thành công!');
            if (imageFiles.length > 0) {
              uploadImages({ id: editingProduct.id, files: imageFiles });
            }
            setShowModal(false);
          },
          onError: () => toast.error('Lỗi cập nhật sản phẩm.'),
        }
      );
    } else {
      createProduct(form, {
        onSuccess: (newProduct) => {
          toast.success('Tạo sản phẩm thành công!');
          if (imageFiles.length > 0 && newProduct?.id) {
            uploadImages({ id: newProduct.id, files: imageFiles });
          }
          setShowModal(false);
        },
        onError: () => toast.error('Lỗi tạo sản phẩm.'),
      });
    }
  };

  const handleDelete = (product: Product) => {
    if (!confirm(`Bạn có chắc muốn ngưng bán "${product.name}"?`)) return;
    deleteProduct(product.id, {
      onSuccess: () => toast.success('Đã ngưng bán sản phẩm.'),
      onError: () => toast.error('Lỗi khi ngưng bán sản phẩm.'),
    });
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Quản lý sản phẩm</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-orange-600 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Thêm sản phẩm
        </button>
      </div>

      {/* Product Table */}
      {isLoading ? (
        <div className="animate-pulse space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-muted" />
          ))}
        </div>
      ) : !data || data.content.length === 0 ? (
        <EmptyState
          icon={<Package className="h-12 w-12" />}
          title="Chưa có sản phẩm"
          description="Bắt đầu bán hàng bằng cách thêm sản phẩm đầu tiên."
          actionLabel="Thêm sản phẩm"
          onAction={openCreate}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ảnh</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tên sản phẩm</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Giá</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Kho</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Trạng thái</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.content.map((product) => (
                <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <img
                      src={product.images?.[0] || '/placeholder-product.png'}
                      alt={product.name}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium">{product.name}</td>
                  <td className="px-4 py-3 text-orange-500 font-semibold">{formatPrice(product.price)}</td>
                  <td className="px-4 py-3">{product.stockQuantity}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        product.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {product.status === 'ACTIVE' ? 'Đang bán' : 'Ngưng bán'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(product)}
                        className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                        title="Sửa"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product)}
                        className="rounded-lg p-2 text-muted-foreground hover:bg-red-50 hover:text-red-500 transition-colors"
                        title="Ngưng bán"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Tên sản phẩm</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Mô tả</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Giá (VNĐ)</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    required
                    min={0}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Số lượng kho</label>
                  <input
                    type="number"
                    value={form.stockQuantity}
                    onChange={(e) => setForm((f) => ({ ...f, stockQuantity: Number(e.target.value) }))}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    required
                    min={0}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Danh mục</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  required
                >
                  <option value="">Chọn danh mục</option>
                  {categories?.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Ảnh sản phẩm</label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-3 py-3 text-sm text-muted-foreground hover:border-primary/50 transition-colors">
                  <Upload className="h-4 w-4" />
                  {imageFiles.length > 0 ? `${imageFiles.length} ảnh đã chọn` : 'Chọn ảnh'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={isCreating || isUpdating}
                className="mt-2 rounded-lg bg-orange-500 py-2.5 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50 transition-colors"
              >
                {isCreating || isUpdating ? 'Đang xử lý...' : editingProduct ? 'Cập nhật' : 'Tạo sản phẩm'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
