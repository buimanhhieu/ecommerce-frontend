import { useEffect, useMemo, useState } from 'react';
import { Select } from 'antd';
import { useProvinces, useDistricts, useWards } from '../hooks/useVietnamLocation';

interface LocationSelectorProps {
  province: string;
  district: string;
  ward: string;
  onChange: (value: { province: string; district: string; ward: string }) => void;
  required?: boolean;
}

export default function LocationSelector({
  province,
  district,
  ward,
  onChange,
  required,
}: LocationSelectorProps) {
  const { data: provinces, isLoading: loadingProvinces } = useProvinces();

  const [provinceCode, setProvinceCode] = useState<number | undefined>(undefined);
  const [districtCode, setDistrictCode] = useState<number | undefined>(undefined);

  // Khi nhận giá trị name từ ngoài (vd: edit address), resolve sang code để cascade dropdown
  useEffect(() => {
    if (!provinces || !province) return;
    const found = provinces.find((p) => p.name === province);
    if (found && found.code !== provinceCode) setProvinceCode(found.code);
  }, [provinces, province, provinceCode]);

  const { data: districts, isLoading: loadingDistricts } = useDistricts(provinceCode);

  useEffect(() => {
    if (!districts || !district) return;
    const found = districts.find((d) => d.name === district);
    if (found && found.code !== districtCode) setDistrictCode(found.code);
  }, [districts, district, districtCode]);

  const { data: wards, isLoading: loadingWards } = useWards(districtCode);

  const provinceOptions = useMemo(
    () => (provinces ?? []).map((p) => ({ value: p.name, label: p.name, code: p.code })),
    [provinces]
  );

  const districtOptions = useMemo(
    () => (districts ?? []).map((d) => ({ value: d.name, label: d.name, code: d.code })),
    [districts]
  );

  const wardOptions = useMemo(
    () => (wards ?? []).map((w) => ({ value: w.name, label: w.name })),
    [wards]
  );

  const handleProvinceChange = (value: string, option: any) => {
    setProvinceCode(option?.code);
    setDistrictCode(undefined);
    onChange({ province: value || '', district: '', ward: '' });
  };

  const handleDistrictChange = (value: string, option: any) => {
    setDistrictCode(option?.code);
    onChange({ province, district: value || '', ward: '' });
  };

  const handleWardChange = (value: string) => {
    onChange({ province, district, ward: value || '' });
  };

  return (
    <>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Tỉnh / Thành phố {required && <span className="text-red-500">*</span>}
        </label>
        <Select
          showSearch
          allowClear
          placeholder="Chọn tỉnh / thành phố"
          value={province || undefined}
          onChange={handleProvinceChange}
          loading={loadingProvinces}
          options={provinceOptions}
          filterOption={(input, option) =>
            (option?.label as string).toLowerCase().includes(input.toLowerCase())
          }
          className="w-full"
          size="large"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Quận / Huyện {required && <span className="text-red-500">*</span>}
        </label>
        <Select
          showSearch
          allowClear
          placeholder={provinceCode ? 'Chọn quận / huyện' : 'Chọn tỉnh / thành phố trước'}
          value={district || undefined}
          onChange={handleDistrictChange}
          loading={loadingDistricts}
          options={districtOptions}
          disabled={!provinceCode}
          filterOption={(input, option) =>
            (option?.label as string).toLowerCase().includes(input.toLowerCase())
          }
          className="w-full"
          size="large"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Phường / Xã {required && <span className="text-red-500">*</span>}
        </label>
        <Select
          showSearch
          allowClear
          placeholder={districtCode ? 'Chọn phường / xã' : 'Chọn quận / huyện trước'}
          value={ward || undefined}
          onChange={handleWardChange}
          loading={loadingWards}
          options={wardOptions}
          disabled={!districtCode}
          filterOption={(input, option) =>
            (option?.label as string).toLowerCase().includes(input.toLowerCase())
          }
          className="w-full"
          size="large"
        />
      </div>
    </>
  );
}
