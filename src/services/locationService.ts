import api from '@/lib/axios';

export interface Country {
  id: number;
  name: string;
  is_active: boolean;
}

export interface State {
  id: number;
  name: string;
  country_id: number;
  is_active: boolean;
}

interface ListCountriesResponse {
  status: boolean;
  data?: {
    countries: Country[];
  };
}

interface ListStatesResponse {
  status: boolean;
  data?: {
    states: State[];
  };
}

export const locationService = {
  async getCountries(): Promise<ListCountriesResponse> {
    const response = await api.post<ListCountriesResponse>('/IbasePMProCRM/ApiAuth/Country/List', {
      page: 1,
      per_page: 1000,
      filters: { is_active: true },
      sort_by: 'name',
      sort_order: 'asc',
    });
    return response.data;
  },

  async getStates(countryId?: number): Promise<ListStatesResponse> {
    const filters: Record<string, unknown> = { is_active: true };
    if (countryId) {
      filters.country_id = countryId;
    }
    
    const response = await api.post<ListStatesResponse>('/IbasePMProCRM/ApiAuth/State/List', {
      page: 1,
      per_page: 1000,
      filters,
      sort_by: 'name',
      sort_order: 'asc',
    });
    return response.data;
  },
};
