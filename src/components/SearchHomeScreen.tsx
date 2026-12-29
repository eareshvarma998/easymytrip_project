import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bot,
  ChevronDown,
  Plane,
  ShieldCheck,
  TicketPercent,
} from 'lucide-react';
import { AIRPORTS, HOME_OFFERS, SPECIAL_FARES, getAirport } from '../data/flights';
import { CabinClass, SearchState, TripType } from '../types';

interface SearchHomeScreenProps {
  search: SearchState;
  onChangeSearch: (patch: Partial<SearchState>) => void;
  onSearch: (promoCode?: string) => void;
  onOpenEvaChat: () => void;
}

const CABIN_CLASSES: CabinClass[] = ['Economy', 'Premium Economy', 'Business', 'First'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseDateParts(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return { day: '14', monthYear: "Jan'2027" };
  return {
    day: String(d.getDate()).padStart(2, '0'),
    monthYear: `${MONTHS[d.getMonth()]}'${d.getFullYear()}`,
  };
}

export function SearchHomeScreen({
  search,
  onChangeSearch,
  onSearch,
  onOpenEvaChat,
}: SearchHomeScreenProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [routeError, setRouteError] = useState('');
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    }
    if (popoverOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [popoverOpen]);

  const fromAirport = getAirport(search.fromCode);
  const toAirport = getAirport(search.toCode);
  const depParts = parseDateParts(search.departureDate);
  const retParts = parseDateParts(search.returnDate);
  const totalTravellers = search.adults + search.children + search.infants;

  const handleSwap = () => {
    onChangeSearch({ fromCode: search.toCode, toCode: search.fromCode });
    setRouteError('');
  };

  const handleSearchClick = () => {
    if (search.fromCode === search.toCode) {
      setRouteError('Departure and destination cities cannot be the same.');
      return;
    }
    setRouteError('');
    onSearch();
  };

  const adjustTraveller = (key: 'adults' | 'children' | 'infants', delta: number) => {
    const min = key === 'adults' ? 1 : 0;
    const max = key === 'adults' ? 9 : key === 'children' ? 6 : Math.min(4, search.adults);
    const next = Math.max(min, Math.min(max, search[key] + delta));
    const patch: Partial<SearchState> = { [key]: next };
    if (key === 'adults' && search.infants > next) {
      patch.infants = next;
    }
    onChangeSearch(patch);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-light-surface">
      {/* Hero Search Gradient Banner */}
      <section className="bg-gradient-to-r from-brand-blue-deep to-brand-blue-cyan py-gutter-xl">
        <div className="max-w-[1240px] mx-auto px-gutter-lg sm:px-gutter-xl">
          {/* Trip Type Row */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-lg">
            <div className="flex items-center gap-gutter-sm" role="radiogroup" aria-label="Trip type">
              {(['One Way', 'Round Trip', 'Multicity'] as TripType[]).map((type) => {
                const active = search.tripType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChangeSearch({ tripType: type })}
                    className={`px-gutter-lg py-gutter-xs rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-surface text-light-primary shadow-sm'
                        : 'text-light-on-primary hover:bg-white/15'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
            <h1 className="font-headline text-lg font-bold text-light-on-primary">Flight Ticket Booking</h1>
          </div>

          {/* Main Search Widget Card */}
          <div className="bg-light-surface rounded-md shadow-lg grid grid-cols-1 md:grid-cols-12 items-stretch relative">
            {/* FROM City */}
            <div className="md:col-span-3 p-gutter-lg border-b md:border-b-0 md:border-r border-light-outline-variant relative">
              <label
                htmlFor="from-city-select"
                className="block text-[11px] font-semibold text-light-on-surface-variant uppercase mb-1"
              >
                FROM
              </label>
              <select
                id="from-city-select"
                value={search.fromCode}
                onChange={(e) => {
                  onChangeSearch({ fromCode: e.target.value });
                  setRouteError('');
                }}
                className="w-full border-0 p-0 font-headline text-[22px] font-bold text-light-on-surface bg-transparent focus:outline-none focus:ring-0"
              >
                {AIRPORTS.map((airport) => (
                  <option key={airport.code} value={airport.code}>
                    {airport.city}
                  </option>
                ))}
              </select>
              <p className="text-xs text-light-on-surface-variant truncate mt-1">
                [{fromAirport.code}] {fromAirport.name}
              </p>

              {/* Swap Cities Button */}
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap departure and destination cities"
                className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-light-surface border border-light-outline-variant shadow-sm items-center justify-center text-light-primary hover:bg-light-primary-container transition-colors"
              >
                <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* TO City */}
            <div className="md:col-span-3 p-gutter-lg md:pl-gutter-xl border-b md:border-b-0 md:border-r border-light-outline-variant">
              <label
                htmlFor="to-city-select"
                className="block text-[11px] font-semibold text-light-on-surface-variant uppercase mb-1"
              >
                TO
              </label>
              <select
                id="to-city-select"
                value={search.toCode}
                onChange={(e) => {
                  onChangeSearch({ toCode: e.target.value });
                  setRouteError('');
                }}
                className="w-full border-0 p-0 font-headline text-[22px] font-bold text-light-on-surface bg-transparent focus:outline-none focus:ring-0"
              >
                {AIRPORTS.map((airport) => (
                  <option key={airport.code} value={airport.code}>
                    {airport.city}
                  </option>
                ))}
              </select>
              <p className="text-xs text-light-on-surface-variant truncate mt-1">
                [{toAirport.code}] {toAirport.name}
              </p>
            </div>

            {/* DEPARTURE DATE */}
            <div className="md:col-span-2 p-gutter-lg border-b md:border-b-0 md:border-r border-light-outline-variant">
              <span className="block text-[11px] font-semibold text-light-on-surface-variant uppercase mb-1">
                DEPARTURE DATE
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-headline text-[22px] font-bold text-light-on-surface tabular-nums">
                  {depParts.day}
                </span>
                <span className="text-[13px] text-light-on-surface">{depParts.monthYear}</span>
              </div>
              <input
                type="date"
                value={search.departureDate}
                onChange={(e) => onChangeSearch({ departureDate: e.target.value })}
                aria-label="Departure date"
                className="mt-1 w-full border-0 p-0 text-xs text-light-on-surface-variant bg-transparent focus:outline-none"
              />
            </div>

            {/* RETURN DATE */}
            <div className="md:col-span-2 p-gutter-lg border-b md:border-b-0 md:border-r border-light-outline-variant">
              <span className="block text-[11px] font-semibold text-light-on-surface-variant uppercase mb-1">
                RETURN DATE
              </span>
              {search.tripType === 'Round Trip' ? (
                <>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-headline text-[22px] font-bold text-light-on-surface tabular-nums">
                      {retParts.day}
                    </span>
                    <span className="text-[13px] text-light-on-surface">{retParts.monthYear}</span>
                  </div>
                  <input
                    type="date"
                    value={search.returnDate}
                    min={search.departureDate}
                    onChange={(e) => onChangeSearch({ returnDate: e.target.value })}
                    aria-label="Return date"
                    className="mt-1 w-full border-0 p-0 text-xs text-light-on-surface-variant bg-transparent focus:outline-none"
                  />
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onChangeSearch({ tripType: 'Round Trip' })}
                  className="text-left text-xs text-light-on-surface-variant mt-2 leading-snug hover:text-light-primary transition-colors"
                >
                  {search.tripType === 'Multicity'
                    ? 'Multi-city leg configured after search'
                    : 'Book a round trip to save more'}
                </button>
              )}
            </div>

            {/* TRAVELLER AND CLASS */}
            <div className="md:col-span-2 p-gutter-lg relative" ref={popoverRef}>
              <button
                type="button"
                onClick={() => setPopoverOpen((v) => !v)}
                className="w-full text-left rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span className="block text-[11px] font-semibold text-light-on-surface-variant uppercase mb-1">
                  TRAVELLER AND CLASS
                </span>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-baseline gap-1 min-w-0">
                    <span className="font-headline text-[22px] font-bold text-light-on-surface tabular-nums">
                      {totalTravellers}
                    </span>
                    <span className="text-[13px] text-light-on-surface truncate">Traveller(s)</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
                </div>
                <p className="text-xs text-light-on-surface-variant mt-1 truncate">{search.cabinClass}</p>
              </button>

              {popoverOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-light-surface rounded-md border border-light-outline-variant shadow-xl p-gutter-lg z-30">
                  <div className="flex flex-col gap-gutter-md">
                    {(
                      [
                        { key: 'adults', label: 'Adults', sub: '12+ yrs' },
                        { key: 'children', label: 'Children', sub: '2–12 yrs' },
                        { key: 'infants', label: 'Infants', sub: 'Under 2 yrs' },
                      ] as const
                    ).map((row) => (
                      <div key={row.key} className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold text-light-on-surface">{row.label}</p>
                          <p className="text-xs text-light-on-surface-variant">{row.sub}</p>
                        </div>
                        <div className="flex items-center gap-gutter-sm">
                          <button
                            type="button"
                            onClick={() => adjustTraveller(row.key, -1)}
                            aria-label={`Decrease ${row.label}`}
                            className="w-7 h-7 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
                          >
                            −
                          </button>
                          <span className="w-5 text-center text-xs font-semibold tabular-nums">
                            {search[row.key]}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustTraveller(row.key, 1)}
                            aria-label={`Increase ${row.label}`}
                            className="w-7 h-7 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}

                    <div className="pt-gutter-sm border-t border-light-outline-variant">
                      <p className="text-xs font-semibold text-light-on-surface mb-gutter-sm">Cabin Class</p>
                      <div className="grid grid-cols-2 gap-gutter-xs">
                        {CABIN_CLASSES.map((cls) => {
                          const active = search.cabinClass === cls;
                          return (
                            <button
                              key={cls}
                              type="button"
                              onClick={() => onChangeSearch({ cabinClass: cls })}
                              className={`px-gutter-sm py-gutter-xs rounded border text-xs font-semibold transition-colors ${
                                active
                                  ? 'border-brand-blue bg-light-primary-container text-light-primary'
                                  : 'border-light-outline-variant text-light-on-surface-variant hover:border-brand-blue'
                              }`}
                            >
                              {cls === 'Premium Economy' ? 'Prem. Economy' : cls}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPopoverOpen(false)}
                      className="w-full py-gutter-sm rounded bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-brand-blue-deep"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {routeError && (
            <p className="mt-2 text-xs font-semibold text-warning-soft">{routeError}</p>
          )}

          {/* Special Fares Row + SEARCH CTA */}
          <div className="mt-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-sm sm:gap-gutter-md flex-wrap">
              <span className="text-xs font-semibold text-light-on-primary">Special Fares (Optional):</span>
              {SPECIAL_FARES.map((fare) => {
                const checked = search.specialFare === fare.id;
                return (
                  <label
                    key={fare.id}
                    className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border text-light-on-primary cursor-pointer transition-colors ${
                      checked
                        ? 'border-white bg-white/25'
                        : 'border-white/40 bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onChangeSearch({ specialFare: checked ? null : fare.id })
                      }
                      className="rounded accent-brand-orange"
                    />
                    <span className="text-xs whitespace-nowrap">
                      {fare.label} · {fare.subtitle}
                    </span>
                  </label>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleSearchClick}
              className="shrink-0 inline-flex items-center justify-center px-10 py-gutter-md rounded-md bg-brand-orange text-light-on-primary font-headline text-base font-bold tracking-wide hover:bg-brand-orange-hover transition-colors shadow-md"
            >
              SEARCH
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-[1240px] mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl pb-24">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-gutter-lg flex items-center gap-1.5 text-xs text-light-on-surface-variant">
          <button type="button" onClick={() => onSearch()} className="text-light-primary hover:underline">
            Home
          </button>
          <span aria-hidden="true">&gt;</span>
          <span>Flights Booking</span>
        </nav>

        {/* Flight Booking Offers */}
        <section>
          <div className="flex items-center justify-center mb-gutter-xl">
            <h2 className="font-headline text-[28px] font-bold text-light-on-surface">
              Flight Booking Offers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl items-stretch">
            {HOME_OFFERS.map((offer) => (
              <article
                key={offer.id}
                className="rounded-md border border-light-outline-variant bg-light-surface shadow-sm overflow-hidden flex flex-col justify-between hover:border-brand-blue transition-colors"
              >
                <div
                  className={`h-36 bg-gradient-to-r ${offer.gradient} p-gutter-lg flex flex-col justify-between text-light-on-primary`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold bg-white/20 px-gutter-sm py-1 rounded">
                      {offer.badge}
                    </span>
                    {offer.rightLabel ? (
                      <span className="font-headline text-base font-bold">{offer.rightLabel}</span>
                    ) : offer.icon === 'plane' ? (
                      <Plane className="w-6 h-6" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <p
                      className={`font-headline font-bold leading-snug ${
                        offer.code ? 'text-[22px]' : 'text-base'
                      }`}
                    >
                      {offer.headline}
                    </p>
                    {offer.code && (
                      <span className="inline-flex items-center gap-1 mt-1 px-gutter-sm py-0.5 rounded bg-white/20 font-mono text-[13px] font-semibold">
                        <TicketPercent className="w-3.5 h-3.5" aria-hidden="true" />
                        {offer.code}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between">
                  <p className="text-sm font-semibold text-light-on-surface leading-snug">{offer.title}</p>
                  <div className={`flex items-center pt-gutter-sm ${offer.validity ? 'justify-between' : 'justify-end'}`}>
                    {offer.validity && (
                      <span className="text-xs text-light-on-surface-variant">{offer.validity}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => onSearch(offer.code || undefined)}
                      className="text-xs font-semibold text-light-primary hover:underline inline-flex items-center gap-1"
                    >
                      <span>Book Now</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-gutter-xl flex justify-center">
            <button
              type="button"
              onClick={() => onSearch()}
              className="px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-brand-blue-deep transition-colors"
            >
              View All
            </button>
          </div>
        </section>
      </main>

      {/* Floating EVA AI Travel Assistant Pill */}
      <button
        type="button"
        onClick={onOpenEvaChat}
        className="fixed bottom-6 right-6 z-30 flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-surface border border-brand-blue shadow-lg hover:bg-light-primary-container transition-colors"
      >
        <span className="w-8 h-8 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center">
          <Bot className="w-4 h-4" aria-hidden="true" />
        </span>
        <div className="text-left">
          <p className="font-headline text-xs font-bold text-light-primary leading-none">EVA</p>
          <p className="text-[11px] text-light-on-surface-variant leading-tight">AI Travel Assistant</p>
        </div>
      </button>
    </div>
  );
}
