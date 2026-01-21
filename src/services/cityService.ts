import api from '@/lib/axios';

export interface City {
  id: number;
  name: string;
  state_name: string;
  country_name: string;
  state_id?: number;
  country_id?: number;
  is_active: boolean;
}

export interface Pagination {
  current_page: number;
  per_page: number;
  total_records: number;
  total_pages: number;
}

interface ListCitiesResponse {
  status: boolean;
  message?: string;
  data?: {
    cities: City[];
    pagination: Pagination;
  };
}

interface CityParams {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  filters?: {
    country_id?: number;
    state_id?: number;
    is_active?: boolean;
  };
}

interface CreateCityData {
  name: string;
  state_id: number;
  country_id: number;
  is_active: boolean;
}

interface UpdateCityData extends CreateCityData {
  id: number;
}

interface ApiResponse {
  status: boolean;
  message?: string;
  errors?: Record<string, string[]>;
}

export const cityService = {
  async list(params: CityParams = {}): Promise<ListCitiesResponse> {
    const response = await api.post<ListCitiesResponse>('/IbasePMProCRM/ApiAuth/City/List', {
      page: params.page || 1,
      per_page: params.per_page || 10,
      search: params.search || '',
      sort_by: params.sort_by || 'name',
      sort_order: params.sort_order || 'asc',
      filters: params.filters || {},
    });
    return response.data;
  },

  async create(data: CreateCityData): Promise<ApiResponse> {
    const response = await api.post<ApiResponse>('/IbasePMProCRM/ApiAuth/City/Create', data);
    return response.data;
  },

  async update(data: UpdateCityData): Promise<ApiResponse> {
    const response = await api.post<ApiResponse>('/IbasePMProCRM/ApiAuth/City/Update', data);
    return response.data;
  },

  async delete(id: number): Promise<ApiResponse> {
    const response = await api.post<ApiResponse>('/IbasePMProCRM/ApiAuth/City/SoftDeleted', { id });
    return response.data;
  },
};
