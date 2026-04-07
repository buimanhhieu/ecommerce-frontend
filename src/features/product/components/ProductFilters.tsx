import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useCategories } from '@/features/product/hooks/useCategories';
import { useDebounce } from '@/hooks/useDebounce';

interface FilterParams {
  keyword?: string;
  categoryId?: string;
  sort?: string;
}

interface ProductFiltersProps {
  onFilter: (params: FilterParams) => void;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({ onFilter }) => {
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('');
  const { data: categories } = useCategories();

  const debouncedKeyword = useDebounce(keyword, 500);

  React.useEffect(() => {
    onFilter({
      keyword: debouncedKeyword || undefined,
      categoryId: categoryId || undefined,
      sort: sort || undefined,
    });
  }, [debouncedKeyword, categoryId, sort, onFilter]);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center">
      {/* Search */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
        />
      </div>

      {/* Category */}
      <select
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
        className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
      >
        <option value="">Tất cả danh mục</option>
        {categories?.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </select>

      {/* Sort */}
      <select
        value={sort}
        onChange={(e) => setSort(e.target.value)}
        className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
      >
        <option value="">Sắp xếp</option>
        <option value="price_asc">Giá thấp → cao</option>
        <option value="price_desc">Giá cao → thấp</option>
        <option value="newest">Mới nhất</option>
      </select>
    </div>
  );
};

export default React.memo(ProductFilters);
