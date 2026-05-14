import { useQuery } from '@tanstack/react-query';
import { vietnamLocationService } from '../services/vietnamLocationService';

export function useProvinces() {
  return useQuery({
    queryKey: ['vn-provinces'],
    queryFn: () => vietnamLocationService.getProvinces(),
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

export function useDistricts(provinceCode?: number) {
  return useQuery({
    queryKey: ['vn-districts', provinceCode],
    queryFn: () => vietnamLocationService.getDistricts(provinceCode!),
    enabled: provinceCode != null,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

export function useWards(districtCode?: number) {
  return useQuery({
    queryKey: ['vn-wards', districtCode],
    queryFn: () => vietnamLocationService.getWards(districtCode!),
    enabled: districtCode != null,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
