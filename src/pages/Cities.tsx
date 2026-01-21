import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { cityService, City, Pagination } from '@/services/cityService';
import { locationService, Country, State } from '@/services/locationService';
import CityModal from '@/components/cities/CityModal';
import DeleteCityDialog from '@/components/cities/DeleteCityDialog';
import { useDebounce } from '@/hooks/useDebounce';

const Cities = () => {
  const [cities, setCities] = useState<City[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');
  
  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [isLoadingCountries, setIsLoadingCountries] = useState(false);
  const [isLoadingStates, setIsLoadingStates] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCity, setEditingCity] = useState<City | null>(null);
  const [deleteCity, setDeleteCity] = useState<City | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const fetchCities = useCallback(async () => {
    setIsLoading(true);
    try {
      const filters: Record<string, unknown> = {};
      if (statusFilter !== 'all') {
        filters.is_active = statusFilter === 'active';
      }
      if (countryFilter !== 'all') {
        filters.country_id = parseInt(countryFilter);
      }
      if (stateFilter !== 'all') {
        filters.state_id = parseInt(stateFilter);
      }

      const response = await cityService.list({
        page,
        per_page: perPage,
        search: debouncedSearch,
        filters,
      });

      if (response.status && response.data) {
        setCities(response.data.cities);
        setPagination(response.data.pagination);
      } else {
        toast.error(response.message || 'Failed to load cities');
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
      toast.error('Failed to load cities');
    } finally {
      setIsLoading(false);
    }
  }, [page, perPage, debouncedSearch, statusFilter, countryFilter, stateFilter]);

  const fetchCountries = async () => {
    setIsLoadingCountries(true);
    try {
      const response = await locationService.getCountries();
      if (response.status && response.data) {
        setCountries(response.data.countries);
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
    } finally {
      setIsLoadingCountries(false);
    }
  };

  const fetchStates = async (countryId?: number) => {
    setIsLoadingStates(true);
    try {
      const response = await locationService.getStates(countryId);
      if (response.status && response.data) {
        setStates(response.data.states);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
    } finally {
      setIsLoadingStates(false);
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  useEffect(() => {
    if (countryFilter !== 'all') {
      fetchStates(parseInt(countryFilter));
    } else {
      setStates([]);
      setStateFilter('all');
    }
  }, [countryFilter]);

  useEffect(() => {
    fetchCities();
  }, [fetchCities]);

  const handleAddCity = () => {
    setEditingCity(null);
    setIsModalOpen(true);
  };

  const handleEditCity = (city: City) => {
    setEditingCity(city);
    setIsModalOpen(true);
  };

  const handleDeleteCity = (city: City) => {
    setDeleteCity(city);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingCity(null);
  };

  const handleModalSuccess = () => {
    handleModalClose();
    fetchCities();
  };

  const handleDeleteSuccess = () => {
    setDeleteCity(null);
    fetchCities();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">City Management</h1>
          <p className="text-muted-foreground">Manage cities in your system</p>
        </div>
        <Button onClick={handleAddCity} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Add New City
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search cities..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-10"
              />
            </div>

            <Select
              value={countryFilter}
              onValueChange={(value) => {
                setCountryFilter(value);
                setStateFilter('all');
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Countries" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="all">All Countries</SelectItem>
                {isLoadingCountries ? (
                  <SelectItem value="loading" disabled>Loading...</SelectItem>
                ) : (
                  countries.map((country) => (
                    <SelectItem key={country.id} value={country.id.toString()}>
                      {country.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>

            <Select
              value={stateFilter}
              onValueChange={(value) => {
                setStateFilter(value);
                setPage(1);
              }}
              disabled={countryFilter === 'all'}
            >
              <SelectTrigger>
                <SelectValue placeholder="All States" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="all">All States</SelectItem>
                {isLoadingStates ? (
                  <SelectItem value="loading" disabled>Loading...</SelectItem>
                ) : (
                  states.map((state) => (
                    <SelectItem key={state.id} value={state.id.toString()}>
                      {state.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>City Name</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : cities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                      No cities found
                    </TableCell>
                  </TableRow>
                ) : (
                  cities.map((city) => (
                    <TableRow key={city.id}>
                      <TableCell className="font-medium">{city.name}</TableCell>
                      <TableCell>{city.state_name}</TableCell>
                      <TableCell>{city.country_name}</TableCell>
                      <TableCell>
                        <Badge variant={city.is_active ? 'default' : 'secondary'} className={city.is_active ? 'bg-green-500 hover:bg-green-600' : ''}>
                          {city.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditCity(city)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteCity(city)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {pagination && pagination.total_pages > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Rows per page:</span>
                <Select
                  value={perPage.toString()}
                  onValueChange={(value) => {
                    setPerPage(parseInt(value));
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Page {pagination.current_page} of {pagination.total_pages}
                </span>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1 || isLoading}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
                    disabled={page === pagination.total_pages || isLoading}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <CityModal
        open={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        city={editingCity}
      />

      <DeleteCityDialog
        city={deleteCity}
        onClose={() => setDeleteCity(null)}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
};

export default Cities;
