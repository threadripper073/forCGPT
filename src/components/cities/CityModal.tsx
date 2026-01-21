import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { cityService, City } from '@/services/cityService';
import { locationService, Country, State } from '@/services/locationService';

const citySchema = z.object({
  name: z.string().min(2, 'City name must be at least 2 characters').max(100, 'City name must be less than 100 characters'),
  country_id: z.string().min(1, 'Please select a country'),
  state_id: z.string().min(1, 'Please select a state'),
  is_active: z.boolean(),
});

type CityFormData = z.infer<typeof citySchema>;

interface CityModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  city?: City | null;
}

const CityModal = ({ open, onClose, onSuccess, city }: CityModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [isLoadingCountries, setIsLoadingCountries] = useState(false);
  const [isLoadingStates, setIsLoadingStates] = useState(false);

  const isEditing = !!city;

  const form = useForm<CityFormData>({
    resolver: zodResolver(citySchema),
    defaultValues: {
      name: '',
      country_id: '',
      state_id: '',
      is_active: true,
    },
  });

  const selectedCountryId = form.watch('country_id');

  useEffect(() => {
    if (open) {
      fetchCountries();
    }
  }, [open]);

  useEffect(() => {
    if (city && open) {
      form.reset({
        name: city.name,
        country_id: city.country_id?.toString() || '',
        state_id: city.state_id?.toString() || '',
        is_active: city.is_active,
      });
      if (city.country_id) {
        fetchStates(city.country_id);
      }
    } else if (!city && open) {
      form.reset({
        name: '',
        country_id: '',
        state_id: '',
        is_active: true,
      });
      setStates([]);
    }
  }, [city, open, form]);

  useEffect(() => {
    if (selectedCountryId && !isEditing) {
      form.setValue('state_id', '');
      fetchStates(parseInt(selectedCountryId));
    } else if (selectedCountryId && isEditing && selectedCountryId !== city?.country_id?.toString()) {
      form.setValue('state_id', '');
      fetchStates(parseInt(selectedCountryId));
    }
  }, [selectedCountryId, isEditing, city?.country_id, form]);

  const fetchCountries = async () => {
    setIsLoadingCountries(true);
    try {
      const response = await locationService.getCountries();
      if (response.status && response.data) {
        setCountries(response.data.countries);
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
      toast.error('Failed to load countries');
    } finally {
      setIsLoadingCountries(false);
    }
  };

  const fetchStates = async (countryId: number) => {
    setIsLoadingStates(true);
    try {
      const response = await locationService.getStates(countryId);
      if (response.status && response.data) {
        setStates(response.data.states);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
      toast.error('Failed to load states');
    } finally {
      setIsLoadingStates(false);
    }
  };

  const onSubmit = async (data: CityFormData) => {
    setIsSubmitting(true);
    try {
      const payload = {
        name: data.name,
        country_id: parseInt(data.country_id),
        state_id: parseInt(data.state_id),
        is_active: data.is_active,
      };

      let response;
      if (isEditing && city) {
        response = await cityService.update({ ...payload, id: city.id });
      } else {
        response = await cityService.create(payload);
      }

      if (response.status) {
        toast.success(isEditing ? 'City updated successfully' : 'City created successfully');
        onSuccess();
      } else {
        toast.error(response.message || 'Operation failed');
      }
    } catch (error) {
      console.error('Error saving city:', error);
      toast.error('Failed to save city');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit City' : 'Add New City'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update the city details below.' : 'Fill in the details to create a new city.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter city name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="country_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isLoadingCountries}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a country" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-popover">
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
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="state_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>State</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={!selectedCountryId || isLoadingStates}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={!selectedCountryId ? "Select a country first" : "Select a state"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-popover">
                      {isLoadingStates ? (
                        <SelectItem value="loading" disabled>Loading...</SelectItem>
                      ) : states.length === 0 ? (
                        <SelectItem value="none" disabled>No states available</SelectItem>
                      ) : (
                        states.map((state) => (
                          <SelectItem key={state.id} value={state.id.toString()}>
                            {state.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <FormLabel className="text-base">Active Status</FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Enable or disable this city
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditing ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  isEditing ? 'Update City' : 'Create City'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CityModal;
