const BASE = 'https://provinces.open-api.vn/api';

export interface VnProvince {
  code: number;
  name: string;
  division_type: string;
  codename: string;
  phone_code: number;
}

export interface VnDistrict {
  code: number;
  name: string;
  division_type: string;
  codename: string;
  province_code: number;
}

export interface VnWard {
  code: number;
  name: string;
  division_type: string;
  codename: string;
  district_code: number;
}

export const vietnamLocationService = {
  getProvinces: () =>
    fetch(`${BASE}/p/`).then((r) => r.json() as Promise<VnProvince[]>),

  getDistricts: (provinceCode: number) =>
    fetch(`${BASE}/p/${provinceCode}?depth=2`)
      .then((r) => r.json())
      .then((data: { districts: VnDistrict[] }) => data.districts),

  getWards: (districtCode: number) =>
    fetch(`${BASE}/d/${districtCode}?depth=2`)
      .then((r) => r.json())
      .then((data: { wards: VnWard[] }) => data.wards),
};
