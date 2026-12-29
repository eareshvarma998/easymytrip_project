import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lock,
  Send,
} from 'lucide-react';
import {
  BANK_PROMOS,
  DATE_FARE_STRIP,
  FLIGHTS,
  SPECIAL_FARES,
  formatDateCompact,
  formatINR,
  getAirport,
  getDatePriceDelta,
} from '../data/flights';
import { Flight, SearchState, SortMode } from '../types';

interface FlightResultsScreenProps {
  search: SearchState;
  lockedFlightIds: string[];
  onChangeSearch: (patch: Partial<SearchState>) => void;
  onModifySearch: () => void;
  onToggleLockPrice: (flightId: string) => void;
  onSelectFlight: (flight: Flight) => void;
  onCopyPromo: (code: string) => void;
}

export function FlightResultsScreen({
  search,
  lockedFlightIds,
  onChangeSearch,
  onModifySearch,
  onToggleLockPrice,
  onSelectFlight,
  onCopyPromo,
}: FlightResultsScreenProps) {
  const [nonStopOnly, setNonStopOnly] = useState(false);
  const [before6AM, setBefore6AM] = useState(false);
  const [after6PM, setAfter6PM] = useState(false);
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [selectedStops, setSelectedStops] = useState<number[]>([]);
  const [maxPrice, setMaxPrice] = useState(28953);
  const [sortMode, setSortMode] = useState<SortMode>('cheapest');
  const [otherSortOpen, setOtherSortOpen] = useState(false);
  const [evaQuery, setEvaQuery] = useState('');
  const [evaFeedback, setEvaFeedback] = useState('');
  const [openLockTipId, setOpenLockTipId] = useState<string | null>(null);
  const [expandedDetailId, setExpandedDetailId] = useState<string | null>(null);

  const fromAirport = getAirport(search.fromCode);
  const toAirport = getAirport(search.toCode);
  const dateDelta = getDatePriceDelta(search.departureDate);
  const totalTravellers = search.adults + search.children + search.infants;

  const cabinMultiplier =
    search.cabinClass === 'Premium Economy'
      ? 1.35
      : search.cabinClass === 'Business'
        ? 2.2
        : search.cabinClass === 'First'
          ? 3.1
          : 1;

  const computedFlights = useMemo(() => {
    return FLIGHTS.map((f) => ({
      ...f,
      displayPrice: Math.round((f.basePrice + dateDelta) * cabinMultiplier),
    }));
  }, [dateDelta, cabinMultiplier]);

  const filteredFlights = useMemo(() => {
    const list = computedFlights.filter((f) => {
      if (nonStopOnly && f.stops !== 0) return false;
      if (before6AM && f.depTime >= '06:00') return false;
      if (after6PM && f.depTime < '18:00') return false;
      if (selectedAirlines.length > 0 && !selectedAirlines.includes(f.airline)) return false;
      if (selectedStops.length > 0) {
        const stopBucket = f.stops >= 2 ? 2 : f.stops;
        if (!selectedStops.includes(stopBucket)) return false;
      }
      if (f.displayPrice > maxPrice) return false;
      return true;
    });

    const sorted = [...list];
    if (sortMode === 'cheapest') {
      sorted.sort((a, b) => a.displayPrice - b.displayPrice || a.durationMinutes - b.durationMinutes);
    } else if (sortMode === 'fastest') {
      sorted.sort((a, b) => a.durationMinutes - b.durationMinutes || a.displayPrice - b.displayPrice);
    } else if (sortMode === 'best') {
      sorted.sort((a, b) => a.displayPrice + a.durationMinutes * 8 - (b.displayPrice + b.durationMinutes * 8));
    } else if (sortMode === 'earliest') {
      sorted.sort((a, b) => a.depTime.localeCompare(b.depTime));
    } else if (sortMode === 'latest') {
      sorted.sort((a, b) => b.depTime.localeCompare(a.depTime));
    }
    return sorted;
  }, [computedFlights, nonStopOnly, before6AM, after6PM, selectedAirlines, selectedStops, maxPrice, sortMode]);

  const bestFlight = useMemo(
    () => [...computedFlights].sort((a, b) => a.displayPrice + a.durationMinutes * 8 - (b.displayPrice + b.durationMinutes * 8))[0],
    [computedFlights],
  );
  const cheapestFlight = useMemo(
    () => [...computedFlights].sort((a, b) => a.displayPrice - b.displayPrice)[0],
    [computedFlights],
  );
  const fastestFlight = useMemo(
    () => [...computedFlights].sort((a, b) => a.durationMinutes - b.durationMinutes)[0],
    [computedFlights],
  );

  const toggleAirline = (airline: string) => {
    setSelectedAirlines((prev) =>
      prev.includes(airline) ? prev.filter((a) => a !== airline) : [...prev, airline],
    );
  };

  const toggleStop = (stop: number) => {
    setSelectedStops((prev) =>
      prev.includes(stop) ? prev.filter((s) => s !== stop) : [...prev, stop],
    );
  };

  const resetFilters = () => {
    setNonStopOnly(false);
    setBefore6AM(false);
    setAfter6PM(false);
    setSelectedAirlines([]);
    setSelectedStops([]);
    setMaxPrice(28953);
    setEvaQuery('');
    setEvaFeedback('');
  };

  const handleEvaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = evaQuery.trim().toLowerCase();
    if (!q) return;

    const applied: string[] = [];
    if (q.includes('indigo')) {
      setSelectedAirlines(['IndiGo']);
      applied.push('IndiGo');
    } else if (q.includes('air india')) {
      setSelectedAirlines(['Air India']);
      applied.push('Air India');
    } else if (q.includes('akasa')) {
      setSelectedAirlines(['Akasa Air']);
      applied.push('Akasa Air');
    }

    if (q.includes('non-stop') || q.includes('nonstop') || q.includes('direct')) {
      setNonStopOnly(true);
      applied.push('Non-stop');
    }
    if (q.includes('morning') || q.includes('before 6')) {
      setBefore6AM(true);
      setAfter6PM(false);
      applied.push('Before 6 AM');
    }
    if (q.includes('evening') || q.includes('after 6') || q.includes('night')) {
      setAfter6PM(true);
      setBefore6AM(false);
      applied.push('After 6 PM');
    }
    if (q.includes('fast') || q.includes('quick')) {
      setSortMode('fastest');
      applied.push('Fastest sort');
    }
    if (q.includes('cheap') || q.includes('lowest')) {
      setSortMode('cheapest');
      applied.push('Cheapest sort');
    }

    const priceMatch = q.match(/(?:under|below|<)\s*(?:₹|rs\.?)?\s*(\d{4,5})/);
    if (priceMatch) {
      const val = Number(priceMatch[1]);
      setMaxPrice(val);
      applied.push(`Under ${formatINR(val)}`);
    }

    setEvaFeedback(
      applied.length > 0
        ? `Applied: ${applied.join(', ')}`
        : 'Try "IndiGo nonstop", "Air India", or "under 7000"',
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-light-background pb-16">
      {/* Compact Search Summary Bar */}
      <section className="bg-light-primary-container border-b border-light-outline-variant py-gutter-md">
        <div className="max-w-[1240px] mx-auto px-gutter-lg sm:px-gutter-xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 gap-gutter-sm items-center">
            <div className="lg:col-span-2 bg-light-surface rounded px-gutter-md py-gutter-sm border border-light-outline-variant">
              <span className="block text-[11px] font-semibold text-light-on-surface-variant">TRIP TYPE</span>
              <span className="text-sm font-semibold text-light-on-surface">{search.tripType}</span>
            </div>
            <div className="lg:col-span-2 bg-light-surface rounded px-gutter-md py-gutter-sm border border-light-outline-variant">
              <span className="block text-[11px] font-semibold text-light-on-surface-variant">FROM</span>
              <span className="text-sm font-semibold text-light-on-surface truncate block">
                {fromAirport.city}({fromAirport.code})
              </span>
            </div>
            <div className="lg:col-span-2 bg-light-surface rounded px-gutter-md py-gutter-sm border border-light-outline-variant">
              <span className="block text-[11px] font-semibold text-light-on-surface-variant">TO</span>
              <span className="text-sm font-semibold text-light-on-surface truncate block">
                {toAirport.city}({toAirport.code})
              </span>
            </div>
            <div className="lg:col-span-2 bg-light-surface rounded px-gutter-md py-gutter-sm border border-light-outline-variant">
              <span className="block text-[11px] font-semibold text-light-on-surface-variant">DEPARTURE DATE</span>
              <span className="text-sm font-semibold text-light-on-surface whitespace-nowrap">
                {formatDateCompact(search.departureDate)}
              </span>
            </div>
            <div className="lg:col-span-2 bg-light-surface rounded px-gutter-md py-gutter-sm border border-light-outline-variant">
              <span className="block text-[11px] font-semibold text-light-on-surface-variant">
                TRAVELLERS &amp; CLASS
              </span>
              <span className="text-sm font-semibold text-light-on-surface truncate block">
                {totalTravellers} Traveller · {search.cabinClass}
              </span>
            </div>
            <div className="lg:col-span-2">
              <button
                type="button"
                onClick={onModifySearch}
                className="w-full py-gutter-md rounded bg-light-surface-container-high text-light-on-surface text-xs font-semibold hover:bg-light-surface-container-highest transition-colors"
              >
                MODIFY SEARCH
              </button>
            </div>
          </div>

          <div className="mt-gutter-sm flex flex-wrap items-center gap-gutter-lg text-xs text-light-on-surface-variant">
            {SPECIAL_FARES.map((fare) => (
              <label key={fare.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={search.specialFare === fare.id}
                  onChange={() =>
                    onChangeSearch({ specialFare: search.specialFare === fare.id ? null : fare.id })
                  }
                  className="rounded text-light-primary"
                />
                <span>{fare.label}</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* Main Results Grid */}
      <main className="max-w-[1240px] mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Filters Sidebar */}
        <aside className="lg:col-span-3 bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-sm font-bold text-light-on-surface uppercase">FILTERS</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-light-primary hover:underline"
            >
              Reset
            </button>
          </div>

          {/* EVA AI Filter */}
          <form
            onSubmit={handleEvaSubmit}
            className="p-gutter-lg bg-light-primary-container/60 border-b border-light-outline-variant"
          >
            <div className="flex items-center gap-gutter-sm mb-2">
              <Bot className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-light-on-surface">EVA AI Filter</p>
                <p className="text-[11px] text-light-on-surface-variant">Mention your flight preference</p>
              </div>
            </div>
            <div className="relative flex items-center">
              <input
                type="text"
                value={evaQuery}
                onChange={(e) => setEvaQuery(e.target.value)}
                placeholder="IndiGo flights nonstop"
                className="w-full rounded-full border border-light-outline-variant bg-light-surface pl-gutter-md pr-9 py-gutter-xs text-xs focus:outline-none focus:border-brand-blue"
              />
              <button
                type="submit"
                aria-label="Apply EVA filter"
                className="absolute right-2.5 text-light-primary hover:text-brand-orange transition-colors"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            {evaFeedback && (
              <p className="mt-1.5 text-[11px] font-medium text-light-primary">{evaFeedback}</p>
            )}
          </form>

          {/* Popular Filters */}
          <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col gap-gutter-sm">
            <h3 className="text-sm font-semibold text-light-on-surface">Popular Filters</h3>
            <label className="flex items-center gap-gutter-sm text-[13px] text-light-on-surface-variant">
              <input
                type="checkbox"
                checked={nonStopOnly}
                onChange={(e) => setNonStopOnly(e.target.checked)}
                className="rounded text-light-primary"
              />
              <span>Non-stop</span>
            </label>
            <label className="flex items-center gap-gutter-sm text-[13px] text-light-on-surface-variant">
              <input
                type="checkbox"
                checked={before6AM}
                onChange={(e) => setBefore6AM(e.target.checked)}
                className="rounded text-light-primary"
              />
              <span>Depart Before 6 AM</span>
            </label>
            <label className="flex items-center gap-gutter-sm text-[13px] text-light-on-surface-variant">
              <input
                type="checkbox"
                checked={after6PM}
                onChange={(e) => setAfter6PM(e.target.checked)}
                className="rounded text-light-primary"
              />
              <span>Depart After 6 PM</span>
            </label>
            {['IndiGo', 'Air India', 'Akasa Air'].map((airline) => (
              <label key={airline} className="flex items-center gap-gutter-sm text-[13px] text-light-on-surface-variant">
                <input
                  type="checkbox"
                  checked={selectedAirlines.includes(airline)}
                  onChange={() => toggleAirline(airline)}
                  className="rounded text-light-primary"
                />
                <span>{airline}</span>
              </label>
            ))}
          </div>

          {/* Stops */}
          <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col gap-gutter-sm">
            <h3 className="text-sm font-semibold text-light-on-surface">Stops</h3>
            {[
              { value: 0, label: 'Non-stop' },
              { value: 1, label: '1 stop' },
              { value: 2, label: '2+ stop' },
            ].map((s) => (
              <label key={s.value} className="flex items-center gap-gutter-sm text-[13px] text-light-on-surface-variant">
                <input
                  type="checkbox"
                  checked={selectedStops.includes(s.value)}
                  onChange={() => toggleStop(s.value)}
                  className="rounded text-light-primary"
                />
                <span>{s.label}</span>
              </label>
            ))}
          </div>

          {/* Price Range */}
          <div className="p-gutter-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-light-on-surface">Price Range</h3>
              <span className="text-xs font-semibold text-light-primary tabular-nums">
                Up to {formatINR(maxPrice)}
              </span>
            </div>
            <input
              type="range"
              min={6036}
              max={28953}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              aria-label="Maximum price filter"
              className="w-full accent-brand-blue"
            />
            <div className="flex items-center justify-between text-xs text-light-on-surface-variant tabular-nums mt-1">
              <span>₹6,036</span>
              <span>₹28,953</span>
            </div>
          </div>
        </aside>

        {/* Right Results Column */}
        <section className="lg:col-span-9 flex flex-col gap-gutter-lg min-w-0">
          {/* Bank Promo Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {BANK_PROMOS.map((promo) => (
              <button
                key={promo.code}
                type="button"
                onClick={() => onCopyPromo(promo.code)}
                className="p-gutter-md rounded bg-success-soft border border-success/30 flex items-center gap-gutter-sm text-left hover:border-success transition-colors"
              >
                <span className="font-mono text-[13px] font-semibold text-light-on-surface shrink-0">
                  {promo.code}
                </span>
                <span className="text-xs text-light-on-surface-variant leading-snug">{promo.text}</span>
              </button>
            ))}
          </div>

          {/* Date Fare Strip */}
          <div className="bg-light-surface rounded-md border border-light-outline-variant p-gutter-sm overflow-x-auto">
            <div className="grid grid-cols-9 min-w-[640px] gap-1 text-center items-center">
              {DATE_FARE_STRIP.map((item) => {
                const isSelected = search.departureDate === item.date;
                const price = Math.round((6228 + item.priceDelta) * cabinMultiplier);
                return (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => onChangeSearch({ departureDate: item.date })}
                    className={`py-gutter-xs px-1 rounded transition-colors ${
                      isSelected
                        ? 'bg-warning-soft border border-warning'
                        : 'hover:bg-light-surface-container border border-transparent'
                    }`}
                  >
                    <p
                      className={`text-xs ${
                        isSelected ? 'font-semibold text-light-on-surface' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {item.label}
                    </p>
                    <p
                      className={`text-xs font-semibold tabular-nums mt-0.5 ${
                        isSelected ? 'text-light-secondary' : 'text-light-on-surface'
                      }`}
                    >
                      {formatINR(price)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sort Pills */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-sm sm:gap-gutter-md">
              {[
                {
                  id: 'best' as const,
                  label: 'BEST',
                  meta: `${formatINR(bestFlight.displayPrice)} | ${bestFlight.duration}`,
                },
                {
                  id: 'cheapest' as const,
                  label: 'CHEAPEST',
                  meta: `${formatINR(cheapestFlight.displayPrice)} | ${cheapestFlight.duration}`,
                },
                {
                  id: 'fastest' as const,
                  label: 'FASTEST',
                  meta: `${formatINR(fastestFlight.displayPrice)} | ${fastestFlight.duration}`,
                },
              ].map((opt) => {
                const active = sortMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortMode(opt.id)}
                    className={`px-gutter-lg py-gutter-sm rounded bg-light-surface text-left transition-colors ${
                      active
                        ? 'border-2 border-brand-blue'
                        : 'border border-light-outline-variant hover:border-brand-blue'
                    }`}
                  >
                    <span
                      className={`block text-xs font-semibold ${
                        active ? 'text-light-primary' : 'text-light-on-surface'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <span className="text-xs text-light-on-surface-variant tabular-nums">{opt.meta}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOtherSortOpen((v) => !v)}
                className="text-xs font-semibold text-light-on-surface-variant hover:text-light-primary inline-flex items-center gap-1"
              >
                <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Other Sort</span>
              </button>
              {otherSortOpen && (
                <div className="absolute right-0 top-full mt-1 w-44 rounded-md border border-light-outline-variant bg-light-surface shadow-lg py-1 z-20 text-xs">
                  {(
                    [
                      { id: 'earliest', label: 'Earliest Departure' },
                      { id: 'latest', label: 'Latest Departure' },
                      { id: 'cheapest', label: 'Price: Low to High' },
                      { id: 'fastest', label: 'Duration: Shortest' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSortMode(item.id);
                        setOtherSortOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-light-surface-container text-light-on-surface"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Table Header */}
          <div className="hidden md:grid px-gutter-lg py-gutter-sm rounded bg-light-surface-container grid-cols-12 text-xs font-semibold text-light-on-surface-variant uppercase">
            <span className="col-span-3">AIRLINES</span>
            <span className="col-span-2">DEPARTURE</span>
            <span className="col-span-2 text-center">DURATION</span>
            <span className="col-span-2">ARRIVE</span>
            <span className="col-span-3">PRICE</span>
          </div>

          {/* Flight Cards */}
          {filteredFlights.length === 0 ? (
            <div className="bg-light-surface rounded-md border border-light-outline-variant p-10 text-center">
              <p className="font-headline text-base font-bold text-light-on-surface">
                No flights match your current filters
              </p>
              <p className="text-xs text-light-on-surface-variant mt-1">
                Try adjusting price range, stops, or airline filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary text-xs font-semibold"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            filteredFlights.map((flight) => {
              const isLocked = lockedFlightIds.includes(flight.id);
              const detailsExpanded = expandedDetailId === flight.id;
              return (
                <article
                  key={flight.id}
                  className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-gutter-lg flex flex-col gap-gutter-md hover:border-brand-blue/50 transition-colors"
                >
                  <div className="grid grid-cols-12 items-center gap-gutter-md">
                    {/* Airline */}
                    <div className="col-span-6 md:col-span-3 flex items-center gap-gutter-md">
                      <div
                        className={`w-10 h-10 rounded ${flight.airlineColor} flex items-center justify-center text-white font-headline text-xs font-bold shrink-0`}
                      >
                        {flight.airlineCode}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-light-on-surface truncate">
                          {flight.airline}
                        </p>
                        <p className="font-mono text-xs text-light-on-surface-variant">
                          {flight.flightNumber}
                        </p>
                      </div>
                    </div>

                    {/* Departure */}
                    <div className="col-span-4 md:col-span-2">
                      <p className="font-headline text-[22px] font-bold text-light-on-surface tabular-nums leading-tight">
                        {flight.depTime}
                      </p>
                      <p className="text-xs text-light-on-surface-variant truncate">
                        {fromAirport.city}({fromAirport.code})
                      </p>
                    </div>

                    {/* Duration */}
                    <div className="col-span-4 md:col-span-2 text-center">
                      <p className="text-xs text-light-on-surface-variant tabular-nums">
                        {flight.duration}
                      </p>
                      <div className="my-1 border-t border-light-outline-variant" />
                      <p className="text-xs text-light-on-surface-variant">{flight.stopLabel}</p>
                    </div>

                    {/* Arrive */}
                    <div className="col-span-4 md:col-span-2">
                      <p className="font-headline text-[22px] font-bold text-light-on-surface tabular-nums leading-tight">
                        {flight.arrTime}
                        {flight.nextDay && (
                          <sup className="text-[10px] font-semibold text-light-secondary ml-0.5">+1</sup>
                        )}
                      </p>
                      <p className="text-xs text-light-on-surface-variant truncate">
                        {toAirport.city}({toAirport.code})
                      </p>
                    </div>

                    {/* Price & Actions */}
                    <div className="col-span-12 md:col-span-3 flex items-center justify-between gap-gutter-sm pt-2 md:pt-0 border-t md:border-t-0 border-light-outline-variant">
                      <span className="font-headline text-[22px] font-bold text-light-on-surface tabular-nums">
                        {formatINR(flight.displayPrice)}
                      </span>
                      <div className="flex flex-col gap-1.5 items-end">
                        <button
                          type="button"
                          onClick={() => onSelectFlight(flight)}
                          className="px-gutter-xl py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-xs font-semibold hover:bg-brand-orange-hover transition-colors whitespace-nowrap"
                        >
                          Book Now
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleLockPrice(flight.id)}
                          className={`inline-flex items-center gap-1 px-gutter-md py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                            isLocked
                              ? 'bg-success-soft text-success border border-success/40'
                              : 'bg-light-primary-container text-light-primary hover:bg-light-surface-container'
                          }`}
                        >
                          {isLocked ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Locked 24h</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Lock Price {formatINR(flight.lockPriceFee)}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Strip */}
                  <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                    <span className="px-gutter-sm py-1 rounded bg-warning-soft text-xs text-light-on-surface">
                      {flight.promoText}
                    </span>
                    <div className="flex items-center gap-gutter-md">
                      {flight.id === '6e-6787' && (
                        <button
                          type="button"
                          onClick={() =>
                            setOpenLockTipId(openLockTipId === flight.id ? null : flight.id)
                          }
                          className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded bg-light-primary-container text-light-primary text-xs font-medium hover:underline"
                        >
                          <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>What is Lock Price?</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDetailId(detailsExpanded ? null : flight.id)
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary hover:underline"
                      >
                        <span>Flight Details</span>
                        {detailsExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {openLockTipId === flight.id && (
                    <div className="p-gutter-sm rounded bg-light-primary-container/70 border border-brand-blue/25 text-xs text-light-on-surface">
                      Lock Price holds this <strong>{formatINR(flight.displayPrice)}</strong> fare for 24 hours
                      for <strong>{formatINR(flight.lockPriceFee)}</strong>, protecting you from sudden fare hikes.
                    </div>
                  )}

                  {detailsExpanded && (
                    <div className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-xs grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                      <div>
                        <p className="font-semibold text-light-on-surface">Route &amp; Terminals</p>
                        <p className="text-light-on-surface-variant mt-1">
                          {fromAirport.code} ({fromAirport.terminal}) →{' '}
                          {flight.layoverCode ? `${flight.layoverCode} → ` : ''}
                          {toAirport.code} ({toAirport.terminal})
                        </p>
                        {flight.layoverCode && (
                          <p className="text-light-on-surface-variant mt-0.5">
                            Layover at {flight.layoverCode}: {flight.layoverDuration}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-light-on-surface">Baggage Allowance</p>
                        <p className="text-light-on-surface-variant mt-1">Cabin: 7 Kgs (1 piece)</p>
                        <p className="text-light-on-surface-variant">Check-in: 15 Kgs (1 piece)</p>
                      </div>
                      <div className="flex flex-col sm:items-end justify-between gap-2">
                        <p className="text-light-on-surface-variant">Refundable · Saver Fare</p>
                        <button
                          type="button"
                          onClick={() => onSelectFlight(flight)}
                          className="text-light-primary font-semibold hover:underline"
                        >
                          Compare More Fares →
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
