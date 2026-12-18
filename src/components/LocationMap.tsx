import * as React from 'react';
import { useMemo, useState } from 'react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Globe,
  MapPin,
  Info,
  Activity,
  Box,
  Layers,
  PlusCircle,
  Search,
  X,
  Check,
} from 'lucide-react';
import {
  REGIONS_DISPLAY,
  LOCATION_CODE_MAPPING,
  LOCATION_SEISMIC_MAPPING,
  SEISMIC_REGIONS,
} from '@/constants';
import { cn } from '@/lib/utils';

const REGION_ICONS: Record<string, React.ReactNode> = {
  'asia-east': <Globe className="w-4 h-4 text-blue-600" />,
  'asia-se': <MapPin className="w-4 h-4 text-emerald-600" />,
  'europe': <Box className="w-4 h-4 text-indigo-600" />,
  'americas': <PlusCircle className="w-4 h-4 text-amber-600" />,
  'mideast-africa': <Layers className="w-4 h-4 text-rose-600" />,
  'oceania': <Activity className="w-4 h-4 text-cyan-600" />,
};

function getCityStandardHint(city: string): string | null {
  const lc = city.toLowerCase();
  for (const key in LOCATION_CODE_MAPPING) {
    if (LOCATION_CODE_MAPPING[key].matches.some((m) => lc.includes(m.toLowerCase()))) {
      return LOCATION_CODE_MAPPING[key].codes[0] || key;
    }
  }
  const seismicKey = LOCATION_SEISMIC_MAPPING[lc];
  if (seismicKey && SEISMIC_REGIONS[seismicKey]) {
    return SEISMIC_REGIONS[seismicKey].name;
  }
  return null;
}

export function KeyMapDialog({
  onSelect,
  currentLocation = '',
}: {
  onSelect: (location: string) => void;
  currentLocation?: string;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');

  const filteredRegions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return REGIONS_DISPLAY.filter((region) => selectedRegion === 'all' || region.id === selectedRegion)
      .map((region) => ({
        ...region,
        cities: q
          ? region.cities.filter(
              (city) =>
                city.toLowerCase().includes(q) ||
                region.name.toLowerCase().includes(q) ||
                (getCityStandardHint(city)?.toLowerCase().includes(q) ?? false)
            )
          : region.cities,
      }))
      .filter((region) => region.cities.length > 0);
  }, [searchQuery, selectedRegion]);

  const totalVisibleCities = useMemo(
    () => filteredRegions.reduce((sum, r) => sum + r.cities.length, 0),
    [filteredRegions]
  );

  const normalizedCurrent = currentLocation.toLowerCase().trim();

  return (
    <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-3xl lg:max-w-5xl bg-white border border-slate-200 shadow-2xl rounded-2xl overflow-hidden p-0 gap-0 max-h-[90vh] flex flex-col [&>button[data-slot=dialog-close]]:top-4 [&>button[data-slot=dialog-close]]:right-4 [&>button[data-slot=dialog-close]]:text-slate-300 [&>button[data-slot=dialog-close]]:hover:text-white [&>button[data-slot=dialog-close]]:hover:bg-white/10">
      {/* Header */}
      <div className="bg-slate-900 px-5 py-4 sm:px-6 sm:py-5 text-white relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-3xl -translate-y-1/2 translate-x-1/2 rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-600/15 blur-2xl translate-y-1/2 -translate-x-1/2 rounded-full pointer-events-none" />

        <DialogHeader className="relative z-10 pr-8">
          <DialogTitle className="flex items-center gap-3 text-lg sm:text-xl font-bold tracking-tight text-white">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-900/40 shrink-0">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <span>Location Key Map</span>
          </DialogTitle>
          <DialogDescription className="text-slate-300 font-normal text-xs sm:text-sm leading-relaxed">
            Choose a project city to automatically configure regional design codes and seismic parameters.
          </DialogDescription>
        </DialogHeader>
      </div>

      {/* Search & Region Filter Bar */}
      <div className="px-4 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 shrink-0 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search city, region, or design code..."
              className="pl-9 pr-8 h-9 bg-white border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 rounded-xl"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="text-xs font-medium text-slate-500 shrink-0 px-1 tabular-nums">
            Showing {totalVisibleCities} {totalVisibleCities === 1 ? 'location' : 'locations'}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedRegion('all')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border',
              selectedRegion === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
            )}
          >
            All Regions
          </button>
          {REGIONS_DISPLAY.map((region) => (
            <button
              key={region.id}
              type="button"
              onClick={() => setSelectedRegion(region.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border flex items-center gap-1.5',
                selectedRegion === region.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              )}
            >
              <span>{region.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Regions & Cities Grid */}
      <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex-1 bg-white">
        {filteredRegions.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <MapPin className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No matching locations found</p>
            <p className="text-xs text-slate-500">
              Try another city name or clear your search filter.
            </p>
          </div>
        ) : (
          <div
            className={cn(
              'grid gap-4',
              filteredRegions.length === 1
                ? 'grid-cols-1'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            )}
          >
            {filteredRegions.map((region) => (
              <div
                key={region.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="bg-white border border-slate-200 p-1.5 rounded-lg shrink-0 shadow-2xs">
                      {REGION_ICONS[region.id] || <MapPin className="w-4 h-4 text-slate-500" />}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider leading-snug">
                      {region.name}
                    </h4>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 rounded-md px-2 py-0.5 tabular-nums shrink-0">
                    {region.cities.length}
                  </span>
                </div>

                <div
                  className={cn(
                    'grid gap-2',
                    filteredRegions.length === 1
                      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
                      : 'grid-cols-2'
                  )}
                >
                  {region.cities.map((city) => {
                    const isSelected =
                      normalizedCurrent.length > 0 &&
                      normalizedCurrent.includes(city.toLowerCase());
                    const stdHint = getCityStandardHint(city);

                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => onSelect(city)}
                        className={cn(
                          'group flex items-start gap-2 rounded-xl border px-3 py-2 text-left transition-all min-h-[44px]',
                          isSelected
                            ? 'bg-blue-50 border-blue-500 text-blue-900 ring-1 ring-blue-500/30 shadow-xs'
                            : 'bg-white border-slate-200/90 text-slate-700 hover:border-blue-400 hover:bg-blue-50/60 hover:text-blue-800 shadow-2xs'
                        )}
                      >
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 mt-0.5 transition-colors" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold leading-snug break-words">
                            {city}
                          </div>
                          {stdHint && (
                            <div
                              className={cn(
                                'text-[10px] leading-tight mt-0.5 break-words',
                                isSelected
                                  ? 'text-blue-700 font-medium'
                                  : 'text-slate-400 group-hover:text-blue-600/80'
                              )}
                            >
                              {stdHint}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 bg-blue-50/70 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-xs shrink-0">
            <Info className="w-4 h-4 text-white" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-blue-950">Smart Standard & Seismic Mapping</p>
            <p className="text-xs text-blue-800/90 leading-relaxed">
              Selecting any city automatically applies the corresponding national design code and regional{' '}
              <strong className="font-semibold">seismic zone</strong> parameters.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-slate-50 px-4 sm:px-6 py-3 flex justify-between items-center border-t border-slate-200 shrink-0 gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Activity className="w-3.5 h-3.5 text-emerald-600" />
          <span>Auto-sync active</span>
        </div>
        <DialogClose
          render={
            <Button variant="outline" className="rounded-xl font-semibold text-xs h-9 px-4">
              Close Map
            </Button>
          }
        />
      </div>
    </DialogContent>
  );
}
