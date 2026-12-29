import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Armchair,
  ArrowUpFromLine,
  Baby,
  Check,
  Circle,
  Lock,
  Luggage,
  Tag,
  Utensils,
  X,
} from 'lucide-react';
import {
  BAGGAGE_ADDONS,
  CABIN_CONFIGS,
  CabinConfig,
  OPTIONAL_LIST_ADDONS,
  POPULAR_ADDONS,
  SEAT_MAP_ROWS,
  formatINR,
  getFlightById,
} from '../data/flights';
import { BookingState, CabinClass, SearchState, SeatCell } from '../types';
import { PriceBreakdown, getSeatPrice } from '../utils/pricing';
import { AddonPreferenceBar, TravellerSummaryCard } from './AddonShared';
import { PriceSummarySidebar } from './PriceSummarySidebar';

interface SeatSelectionScreenProps {
  search: SearchState;
  booking: BookingState;
  breakdown: PriceBreakdown;
  onUpdateBooking: (patch: Partial<BookingState>) => void;
  onChangeClass: (newClass: CabinClass) => void;
  onEditTravellers: () => void;
  onGoToMeals: () => void;
  onSkipToPayment: () => void;
}

const CABIN_STYLES: Record<
  CabinClass,
  {
    seatSize: string;
    availableClass: string;
    extraClass: string;
    headerClass: string;
    badgeText: string;
  }
> = {
  First: {
    seatSize: 'w-12 h-11 sm:w-14 sm:h-12 text-xs',
    availableClass:
      'bg-[#F5F3FF] border-[#6D28D9] text-[#4C1D95] hover:bg-[#EDE9FE]',
    extraClass:
      'bg-[#FEF3C7] border-[#D97706] text-[#92400E] hover:bg-[#FDE68A]',
    headerClass: 'bg-[#F5F3FF] border-[#DDD6FE] text-[#4C1D95]',
    badgeText: '1-2-1 Suite',
  },
  Business: {
    seatSize: 'w-9 h-9 sm:w-10 sm:h-10 text-[11px]',
    availableClass:
      'bg-[#EBF4FF] border-[#004D99] text-[#003063] hover:bg-[#DBEAFE]',
    extraClass:
      'bg-[#FEF3C7] border-[#D97706] text-[#92400E] hover:bg-[#FDE68A]',
    headerClass: 'bg-[#EBF4FF] border-[#BFDBFE] text-[#003063]',
    badgeText: '2-2-2 Flatbed',
  },
  'Premium Economy': {
    seatSize: 'w-8 h-8 sm:w-9 sm:h-9 text-[11px]',
    availableClass:
      'bg-[#ECFEFF] border-[#0E7490] text-[#155E75] hover:bg-[#CFFAFE]',
    extraClass:
      'bg-[#FEF3C7] border-[#D97706] text-[#92400E] hover:bg-[#FDE68A]',
    headerClass: 'bg-[#ECFEFF] border-[#A5F3FC] text-[#155E75]',
    badgeText: '2-3-2 Extra Pitch',
  },
  Economy: {
    seatSize: 'w-7 h-7 sm:w-8 sm:h-8 text-[10px]',
    availableClass:
      'bg-[#F0F9FF] border-[#0284C7] text-[#075985] hover:bg-[#E0F2FE]',
    extraClass:
      'bg-[#FEF3C7] border-[#D97706] text-[#92400E] hover:bg-[#FDE68A]',
    headerClass: 'bg-[#F0F9FF] border-[#BAE6FD] text-[#075985]',
    badgeText: '3-3-3 Standard',
  },
};

function LavatoryRow({ label }: { label: string }) {
  return (
    <div className="w-full flex items-center justify-between gap-2 my-1.5 px-2">
      <div className="flex items-center gap-1 px-2 py-1 rounded bg-light-surface-container border border-light-outline-variant text-[10px] font-semibold text-light-on-surface-variant">
        <span aria-hidden="true">WC</span>
        <span className="hidden sm:inline">Lav</span>
      </div>
      <span className="text-[10px] font-medium text-light-on-surface-variant uppercase tracking-wide">
        {label}
      </span>
      <div className="flex items-center gap-1 px-2 py-1 rounded bg-light-surface-container border border-light-outline-variant text-[10px] font-semibold text-light-on-surface-variant">
        <span aria-hidden="true">WC</span>
        <span className="hidden sm:inline">Lav</span>
      </div>
    </div>
  );
}

function ExitMarkers({ label }: { label?: string }) {
  return (
    <div className="w-full flex items-center justify-between my-1 px-0">
      <span className="px-1.5 py-0.5 rounded-r bg-success text-white text-[9px] font-bold tracking-wider">
        ◀ EXIT
      </span>
      {label && (
        <span className="text-[10px] font-medium text-success">{label}</span>
      )}
      <span className="px-1.5 py-0.5 rounded-l bg-success text-white text-[9px] font-bold tracking-wider">
        EXIT ▶
      </span>
    </div>
  );
}

export function SeatSelectionScreen({
  search,
  booking,
  breakdown,
  onUpdateBooking,
  onChangeClass,
  onEditTravellers,
  onGoToMeals,
  onSkipToPayment,
}: SeatSelectionScreenProps) {
  const [activeTab, setActiveTab] = useState<'seat' | 'baggage' | 'popular'>('seat');
  const [activeLeg, setActiveLeg] = useState<'LEG-1' | 'LEG-2'>('LEG-1');
  const [hoveredSeat, setHoveredSeat] = useState<SeatCell | null>(null);
  const [lockedNoticeCabin, setLockedNoticeCabin] = useState<CabinClass | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const cabinRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const flight = getFlightById(booking.selectedFlightId);
  const allLegRows = SEAT_MAP_ROWS[activeLeg] ?? [];
  const legAssignments = useMemo(
    () => booking.selectedSeatsByLeg[activeLeg] ?? {},
    [booking.selectedSeatsByLeg, activeLeg],
  );

  // Assignable travellers: Adults and Children only (Infants get no seat)
  const assignableTravellers = useMemo(
    () => booking.travellers.filter((t) => t.type !== 'Infant'),
    [booking.travellers],
  );
  const infants = useMemo(
    () => booking.travellers.filter((t) => t.type === 'Infant'),
    [booking.travellers],
  );

  const [activeTravellerId, setActiveTravellerId] = useState<string>(
    assignableTravellers[0]?.id ?? 'adult-1',
  );

  useEffect(() => {
    if (!assignableTravellers.some((t) => t.id === activeTravellerId)) {
      setActiveTravellerId(assignableTravellers[0]?.id ?? '');
    }
  }, [assignableTravellers, activeTravellerId]);

  const leg1Label = flight.layoverCode
    ? `${search.fromCode} - ${flight.layoverCode}`
    : `${search.fromCode} - ${search.toCode}`;
  const leg2Label = flight.layoverCode ? `${flight.layoverCode} - ${search.toCode}` : null;

  // Map seatCode -> travellerId on current leg
  const seatOwnerMap = useMemo(() => {
    const map: Record<string, string> = {};
    Object.entries(legAssignments).forEach(([travId, code]) => {
      if (code) map[code] = travId;
    });
    return map;
  }, [legAssignments]);

  const currentLegTotalFee = useMemo(
    () =>
      Object.values(legAssignments).reduce(
        (sum, code) => sum + getSeatPrice(activeLeg, code),
        0,
      ),
    [legAssignments, activeLeg],
  );

  const activeTraveller =
    assignableTravellers.find((t) => t.id === activeTravellerId) ?? assignableTravellers[0];

  const getTravellerDisplayName = (tId: string) => {
    const idx = assignableTravellers.findIndex((t) => t.id === tId);
    const t = assignableTravellers[idx];
    if (!t) return 'Traveller';
    const full = `${t.firstName} ${t.lastName}`.trim();
    return full || `${t.type} ${idx + 1}`;
  };

  const getTravellerShortTag = (tId: string) => {
    const idx = assignableTravellers.findIndex((t) => t.id === tId);
    const t = assignableTravellers[idx];
    if (!t) return 'T1';
    return `${t.type === 'Adult' ? 'A' : 'C'}${idx + 1}`;
  };

  const jumpToCabin = (cabinId: CabinClass) => {
    const container = scrollContainerRef.current;
    const target = cabinRefs.current[cabinId];
    if (!container || !target) return;
    const top = target.offsetTop - 16;
    container.scrollTo({ top, behavior: 'smooth' });
  };

  const handleSeatClick = (seat: SeatCell) => {
    if (seat.cabin !== search.cabinClass) {
      setLockedNoticeCabin(seat.cabin);
      return;
    }
    setLockedNoticeCabin(null);
    if (seat.status === 'occupied' || !activeTraveller) return;

    const currentOwnerId = seatOwnerMap[seat.code];
    const nextLegMap = { ...legAssignments };

    // If this seat is already assigned to the active traveller, unassign it
    if (currentOwnerId === activeTraveller.id) {
      delete nextLegMap[activeTraveller.id];
      onUpdateBooking({
        selectedSeatsByLeg: {
          ...booking.selectedSeatsByLeg,
          [activeLeg]: nextLegMap,
        },
      });
      return;
    }

    // Ignore click if held by another traveller (unless they clear it first)
    if (currentOwnerId && currentOwnerId !== activeTraveller.id) {
      return;
    }

    nextLegMap[activeTraveller.id] = seat.code;
    onUpdateBooking({
      selectedSeatsByLeg: {
        ...booking.selectedSeatsByLeg,
        [activeLeg]: nextLegMap,
      },
    });

    // Auto-advance to next unassigned traveller
    const nextUnassigned = assignableTravellers.find(
      (t) => t.id !== activeTraveller.id && !nextLegMap[t.id],
    );
    if (nextUnassigned) {
      setActiveTravellerId(nextUnassigned.id);
    }
  };

  const clearTravellerSeat = (travellerId: string) => {
    const nextLegMap = { ...legAssignments };
    delete nextLegMap[travellerId];
    onUpdateBooking({
      selectedSeatsByLeg: {
        ...booking.selectedSeatsByLeg,
        [activeLeg]: nextLegMap,
      },
    });
    setActiveTravellerId(travellerId);
  };

  const toggleId = (field: 'extraBaggageIds' | 'popularAddonIds' | 'listAddonIds', id: string) => {
    const current = booking[field];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    onUpdateBooking({ [field]: next });
  };

  const renderSeatButton = (seat: SeatCell | undefined, cabin: CabinConfig) => {
    if (!seat) return null;
    const style = CABIN_STYLES[cabin.id];
    const isLockedCabin = cabin.id !== search.cabinClass;
    const ownerId = seatOwnerMap[seat.code];
    const isSelected = Boolean(ownerId);
    const isOccupied = seat.status === 'occupied';
    const isExtra = seat.status === 'extra';
    const isOwnedByOther = ownerId && ownerId !== activeTraveller?.id;

    const ariaLabel = isLockedCabin
      ? `Seat ${seat.code}, ${cabin.label}. Change your class to select this seat.`
      : isOccupied
        ? `Seat ${seat.code}, Occupied`
        : isSelected
          ? `Seat ${seat.code}, Selected for ${getTravellerDisplayName(ownerId)}, ${seat.price === 0 ? 'Free' : formatINR(seat.price)}`
          : `Seat ${seat.code}, ${isExtra ? 'Extra legroom' : 'Available'}, ${seat.price === 0 ? 'Free' : formatINR(seat.price)}`;

    const tooltipTitle = isLockedCabin
      ? `${seat.code} · Change your class to select this seat`
      : isOccupied
        ? `${seat.code} · Occupied`
        : `${seat.code} · ${cabin.label} · ${seat.price === 0 ? 'Free' : formatINR(seat.price)}`;

    let stateClasses = '';
    if (isLockedCabin) {
      stateClasses =
        'bg-light-surface-container-high border-light-outline-variant text-light-outline opacity-60 cursor-not-allowed hover:opacity-80';
    } else if (isOccupied) {
      stateClasses =
        'bg-light-surface-container-high border-light-outline-variant text-light-outline cursor-not-allowed';
    } else if (isSelected) {
      stateClasses = isOwnedByOther
        ? 'bg-brand-blue-deep border-brand-blue-deep text-white ring-2 ring-brand-blue/40'
        : 'bg-brand-blue border-brand-blue-deep text-white ring-2 ring-brand-orange scale-[1.04]';
    } else if (isExtra) {
      stateClasses = style.extraClass;
    } else {
      stateClasses = style.availableClass;
    }

    return (
      <button
        key={seat.code}
        type="button"
        onMouseEnter={() => setHoveredSeat(seat)}
        onMouseLeave={() => setHoveredSeat((curr) => (curr?.code === seat.code ? null : curr))}
        onFocus={() => setHoveredSeat(seat)}
        onBlur={() => setHoveredSeat((curr) => (curr?.code === seat.code ? null : curr))}
        onClick={() => handleSeatClick(seat)}
        aria-label={ariaLabel}
        aria-disabled={isLockedCabin || isOccupied}
        title={tooltipTitle}
        className={`relative rounded border font-semibold flex flex-col items-center justify-center leading-none transition-transform shrink-0 ${style.seatSize} ${stateClasses}`}
      >
        {isOccupied && !isLockedCabin ? (
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        ) : isSelected ? (
          <>
            <Check className="w-3 h-3" aria-hidden="true" />
            <span className="text-[9px] leading-none mt-0.5 font-mono">
              {assignableTravellers.length > 1 ? getTravellerShortTag(ownerId) : seat.col}
            </span>
          </>
        ) : isLockedCabin ? (
          <span className="text-[9px] font-mono">{seat.col}</span>
        ) : (
          <>
            <span className="font-mono leading-none">{seat.code.replace(/^\d+/, '')}</span>
            {isExtra && (
              <span className="text-[8px] font-bold leading-none mt-0.5">XL</span>
            )}
            {!isExtra && seat.price === 0 && (
              <span className="text-[7px] font-semibold text-success leading-none mt-0.5">Free</span>
            )}
          </>
        )}
      </button>
    );
  };

  return (
    <main className="max-w-[1240px] mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start pb-20">
      {/* Left Column */}
      <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
        <TravellerSummaryCard search={search} booking={booking} onEdit={onEditTravellers} />

        {/* Baggage Tracking & Delay Protection */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <Luggage className="w-6 h-6 text-light-primary shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-headline text-sm font-bold text-light-on-surface">
                Baggage Tracking &amp; Delay Protection
              </h2>
              <p className="text-xs text-light-on-surface-variant">
                Get ₹ 19,000 guaranteed payout per bag if not delivered within 96 hours.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-lg">
            <div className="text-right">
              <p className="font-headline text-[15px] font-bold text-light-on-surface tabular-nums">₹ 95</p>
              <p className="text-xs text-light-on-surface-variant">per traveler</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateBooking({ baggageProtectionAdded: !booking.baggageProtectionAdded })
              }
              className={`px-gutter-xl py-1 rounded-full border text-xs font-semibold transition-colors ${
                booking.baggageProtectionAdded
                  ? 'border-success bg-success-soft text-success'
                  : 'border-brand-blue text-light-primary hover:bg-light-primary-container'
              }`}
            >
              {booking.baggageProtectionAdded ? 'Added ✓' : 'Add'}
            </button>
          </div>
        </section>

        <AddonPreferenceBar
          mode={booking.addonMode}
          onChangeMode={(addonMode) => onUpdateBooking({ addonMode })}
        />

        {/* Mode 1: Step-by-step */}
        {booking.addonMode === 'step' && (
          <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
            {/* Tabs */}
            <div className="px-gutter-lg sm:px-gutter-xl border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-gutter-lg sm:gap-gutter-xl overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab('seat')}
                  className={`inline-flex items-center gap-1.5 py-gutter-md border-b-2 text-sm font-semibold whitespace-nowrap ${
                    activeTab === 'seat'
                      ? 'border-brand-blue text-light-primary'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  <Armchair className="w-4 h-4" />
                  <span>Seat</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToMeals}
                  className="inline-flex items-center gap-1.5 py-gutter-md border-b-2 border-transparent text-light-on-surface-variant hover:text-light-primary text-sm font-semibold whitespace-nowrap"
                >
                  <Utensils className="w-4 h-4" />
                  <span>Meal</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('baggage')}
                  className={`inline-flex items-center gap-1.5 py-gutter-md border-b-2 text-sm font-semibold whitespace-nowrap ${
                    activeTab === 'baggage'
                      ? 'border-brand-blue text-light-primary'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  <Luggage className="w-4 h-4" />
                  <span>Baggage</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('popular')}
                  className={`inline-flex items-center gap-1.5 py-gutter-md border-b-2 text-sm font-semibold whitespace-nowrap ${
                    activeTab === 'popular'
                      ? 'border-brand-blue text-light-primary'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  <Tag className="w-4 h-4" />
                  <span>Popular Add Ons</span>
                </button>
              </div>
              <button
                type="button"
                onClick={onGoToMeals}
                className="text-xs font-semibold text-light-primary hover:underline py-2 whitespace-nowrap"
              >
                Skip seat selection
              </button>
            </div>

            {activeTab === 'seat' && (
              <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
                {/* Top Strip: Leg Switcher, Booked Class & Quick Cabin Jump */}
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => setActiveLeg('LEG-1')}
                        className={`px-gutter-md py-1 rounded-full text-xs font-semibold transition-colors ${
                          activeLeg === 'LEG-1'
                            ? 'bg-brand-blue text-white'
                            : 'border border-brand-blue text-light-primary hover:bg-light-primary-container'
                        }`}
                      >
                        {leg1Label}
                      </button>
                      {leg2Label && (
                        <button
                          type="button"
                          onClick={() => setActiveLeg('LEG-2')}
                          className={`px-gutter-md py-1 rounded-full text-xs font-semibold transition-colors ${
                            activeLeg === 'LEG-2'
                              ? 'bg-brand-blue text-white'
                              : 'border border-brand-blue text-light-primary hover:bg-light-primary-container'
                          }`}
                        >
                          {leg2Label}
                        </button>
                      )}
                      <span className="ml-1 text-xs text-light-on-surface-variant">
                        Booked class:{' '}
                        <strong className="text-light-on-surface">{search.cabinClass}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-gutter-sm">
                      <div
                        className={`w-7 h-7 rounded ${flight.airlineColor} flex items-center justify-center text-white font-headline text-[11px] font-bold`}
                      >
                        {flight.airlineCode}
                      </div>
                      <span className="text-xs font-semibold text-light-on-surface">
                        {flight.airline} <span className="font-mono text-light-on-surface-variant font-normal">{flight.flightNumber} · Wide-body</span>
                      </span>
                    </div>
                  </div>

                  {/* Quick Jump Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 bg-light-surface-container-low p-1.5 rounded border border-light-outline-variant">
                    <span className="text-[11px] font-semibold text-light-on-surface-variant px-2">
                      Jump to cabin:
                    </span>
                    {CABIN_CONFIGS.map((cabin) => {
                      const isBooked = cabin.id === search.cabinClass;
                      return (
                        <button
                          key={cabin.id}
                          type="button"
                          onClick={() => jumpToCabin(cabin.id)}
                          className={`px-3 py-1 rounded text-xs font-semibold transition-colors inline-flex items-center gap-1 whitespace-nowrap ${
                            isBooked
                              ? 'bg-brand-blue text-white shadow-sm'
                              : 'bg-light-surface border border-light-outline-variant text-light-on-surface hover:border-brand-blue'
                          }`}
                        >
                          <span>{cabin.label}</span>
                          {!isBooked && <Lock className="w-3 h-3 opacity-60" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Traveller Assignment Panel */}
                <div className="p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-light-on-surface">
                      Assigning seat for:{' '}
                      <span className="text-light-primary">
                        {activeTraveller ? getTravellerDisplayName(activeTraveller.id) : '—'}
                      </span>
                      <span className="text-light-on-surface-variant font-normal ml-1.5">
                        ({Object.keys(legAssignments).length} of {assignableTravellers.length} assigned on this leg)
                      </span>
                    </p>
                    <span className="text-xs font-semibold text-light-on-surface tabular-nums">
                      Leg seat fee: {currentLegTotalFee === 0 ? '₹0' : formatINR(currentLegTotalFee)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    {assignableTravellers.map((trav, idx) => {
                      const isActive = trav.id === activeTraveller?.id;
                      const assignedCode = legAssignments[trav.id];
                      const assignedPrice = assignedCode ? getSeatPrice(activeLeg, assignedCode) : 0;
                      const label = trav.firstName.trim()
                        ? `${trav.firstName} ${trav.lastName}`.trim()
                        : `${trav.type} ${idx + 1}`;
                      return (
                        <div
                          key={trav.id}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded border text-xs transition-colors ${
                            isActive
                              ? 'border-brand-blue bg-light-primary-container text-light-primary font-semibold'
                              : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setActiveTravellerId(trav.id)}
                            className="inline-flex items-center gap-1.5 text-left"
                          >
                            <span className="font-mono text-[10px] px-1 py-0.5 rounded bg-black/5">
                              {trav.type === 'Adult' ? 'A' : 'C'}{idx + 1}
                            </span>
                            <span>{label}</span>
                            <span className="text-light-on-surface-variant font-normal">
                              ·{' '}
                              {assignedCode
                                ? `${assignedCode} (${assignedPrice === 0 ? 'Free' : formatINR(assignedPrice)})`
                                : 'No seat'}
                            </span>
                          </button>
                          {assignedCode && (
                            <button
                              type="button"
                              onClick={() => clearTravellerSeat(trav.id)}
                              aria-label={`Clear seat ${assignedCode} for ${label}`}
                              className="text-light-on-surface-variant hover:text-light-error"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {infants.map((inf, idx) => (
                      <span
                        key={inf.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-dashed border-light-outline-variant text-xs text-light-on-surface-variant"
                      >
                        <Baby className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Infant {idx + 1} · Lap infant (no seat)</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Accessible Legend (icons + text, not color alone) + Hover Readout */}
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-light-on-surface-variant">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded border border-[#0284C7] bg-[#F0F9FF] text-[#075985] inline-flex items-center justify-center">
                        <Circle className="w-2.5 h-2.5" aria-hidden="true" />
                      </span>
                      <span>Available</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded border border-brand-blue-deep bg-brand-blue text-white inline-flex items-center justify-center">
                        <Check className="w-3 h-3" aria-hidden="true" />
                      </span>
                      <span>Selected</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded border border-light-outline-variant bg-light-surface-container-high text-light-outline inline-flex items-center justify-center">
                        <X className="w-3 h-3" aria-hidden="true" />
                      </span>
                      <span>Occupied</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded border border-[#D97706] bg-[#FEF3C7] text-[#92400E] inline-flex items-center justify-center">
                        <ArrowUpFromLine className="w-3 h-3" aria-hidden="true" />
                      </span>
                      <span>Extra legroom (XL)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded border border-light-outline-variant bg-light-surface-container-high text-light-outline opacity-60 inline-flex items-center justify-center">
                        <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                      </span>
                      <span>Other class (locked)</span>
                    </span>
                  </div>

                  {/* Cabin color swatch strip */}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-light-on-surface-variant">
                    <span>Cabin colours:</span>
                    {CABIN_CONFIGS.map((c) => {
                      const st = CABIN_STYLES[c.id];
                      return (
                        <span key={c.id} className="inline-flex items-center gap-1">
                          <span className={`w-3 h-3 rounded-sm border ${st.headerClass}`} />
                          <span>
                            {c.label} ({c.layoutLabel})
                          </span>
                        </span>
                      );
                    })}
                  </div>

                  {/* Live Hover Seat Info Bar */}
                  <div
                    role="status"
                    className={`min-h-[34px] px-3 py-1.5 rounded border text-xs flex flex-wrap items-center justify-between gap-2 ${
                      hoveredSeat && hoveredSeat.cabin !== search.cabinClass
                        ? 'bg-warning-soft/50 border-warning text-light-on-surface'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {hoveredSeat ? (
                      hoveredSeat.cabin !== search.cabinClass ? (
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Lock className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                          <span>
                            Seat <strong className="font-mono">{hoveredSeat.code}</strong> ({hoveredSeat.cabin}):{' '}
                            <strong>Change your class to select this seat</strong>
                          </span>
                        </span>
                      ) : (
                        <span>
                          Seat <strong className="font-mono">{hoveredSeat.code}</strong> · {hoveredSeat.cabin} ·{' '}
                          {hoveredSeat.status === 'occupied'
                            ? 'Occupied'
                            : seatOwnerMap[hoveredSeat.code]
                              ? `Selected for ${getTravellerDisplayName(seatOwnerMap[hoveredSeat.code])}`
                              : hoveredSeat.status === 'extra'
                                ? 'Extra legroom (XL)'
                                : 'Available'}{' '}
                          {hoveredSeat.status !== 'occupied' && (
                            <>
                              ·{' '}
                              <strong className="tabular-nums text-light-primary">
                                {hoveredSeat.price === 0 ? 'Free' : formatINR(hoveredSeat.price)}
                              </strong>
                            </>
                          )}
                        </span>
                      )
                    ) : (
                      <span className="text-light-on-surface-variant">
                        Hover any seat to view its number, cabin, availability, and price. No seat is pre-selected.
                      </span>
                    )}
                  </div>

                  {/* Click-on-locked-cabin notice with optional Change Class action */}
                  {lockedNoticeCabin && (
                    <div className="p-gutter-md rounded border border-warning bg-warning-soft/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-light-on-surface font-medium inline-flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                        <span>
                          Change your class to select a <strong>{lockedNoticeCabin}</strong> seat. Switching clears
                          previously selected seats.
                        </span>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onChangeClass(lockedNoticeCabin);
                            setLockedNoticeCabin(null);
                          }}
                          className="px-3 py-1 rounded-full bg-brand-blue text-white font-semibold hover:bg-brand-blue-deep transition-colors"
                        >
                          Switch to {lockedNoticeCabin}
                        </button>
                        <button
                          type="button"
                          onClick={() => setLockedNoticeCabin(null)}
                          aria-label="Dismiss class notice"
                          className="text-light-on-surface-variant hover:text-light-on-surface"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Single Scrollable Wide-Body Aircraft (Nose to Tail) */}
                <div
                  ref={scrollContainerRef}
                  className="relative max-h-[680px] overflow-y-auto overflow-x-auto rounded-md border border-light-outline-variant bg-[#F8FAFC] py-6 px-2"
                >
                  <div className="relative mx-auto w-[370px] sm:w-[680px] flex flex-col items-center">
                    {/* Nose & Cockpit */}
                    <div className="w-[360px] sm:w-[440px] rounded-t-[170px] border-2 border-b-0 border-light-outline-variant bg-light-surface pt-8 pb-4 px-6 flex flex-col items-center shadow-sm relative z-10">
                      <span className="text-[10px] font-bold tracking-[0.2em] text-light-on-surface-variant uppercase">
                        Cockpit · Nose
                      </span>
                      {/* Cockpit windshield SVG */}
                      <svg
                        viewBox="0 0 180 38"
                        className="w-40 h-9 mt-2 text-brand-blue-deep/80"
                        aria-hidden="true"
                      >
                        <path
                          d="M20,30 Q50,6 86,8 L86,26 Q54,24 20,30 Z"
                          fill="currentColor"
                          opacity="0.75"
                        />
                        <path
                          d="M160,30 Q130,6 94,8 L94,26 Q126,24 160,30 Z"
                          fill="currentColor"
                          opacity="0.75"
                        />
                        <rect x="88" y="8" width="4" height="19" fill="#CBD5E1" />
                      </svg>
                      <div className="mt-2 w-full border-t border-dashed border-light-outline-variant pt-1.5">
                        <LavatoryRow label="Forward Galley" />
                      </div>
                      <ExitMarkers label="Door 1 · Front Exit" />
                    </div>

                    {/* Fuselage + Swept Wings Wrapper */}
                    <div className="relative w-full flex justify-center">
                      {/* Left Swept Wing Silhouette */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none hidden sm:flex absolute left-0 top-[44%] w-[124px] h-[340px] flex-col items-start justify-center"
                      >
                        <svg viewBox="0 0 130 340" className="w-full h-full">
                          <polygon
                            points="130,10 130,275 8,330 8,160"
                            fill="#E2E8F0"
                            stroke="#CBD5E1"
                            strokeWidth="2"
                          />
                          <line x1="25" y1="168" x2="128" y2="42" stroke="#CBD5E1" strokeWidth="1.5" />
                          <text
                            x="64"
                            y="215"
                            fill="#64748B"
                            fontSize="10"
                            fontWeight="700"
                            letterSpacing="2"
                            transform="rotate(-48 64 215)"
                          >
                            LEFT WING
                          </text>
                        </svg>
                      </div>

                      {/* Right Swept Wing Silhouette */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none hidden sm:flex absolute right-0 top-[44%] w-[124px] h-[340px] flex-col items-end justify-center"
                      >
                        <svg viewBox="0 0 130 340" className="w-full h-full">
                          <polygon
                            points="0,10 0,275 122,330 122,160"
                            fill="#E2E8F0"
                            stroke="#CBD5E1"
                            strokeWidth="2"
                          />
                          <line x1="2" y1="42" x2="105" y2="168" stroke="#CBD5E1" strokeWidth="1.5" />
                          <text
                            x="48"
                            y="175"
                            fill="#64748B"
                            fontSize="10"
                            fontWeight="700"
                            letterSpacing="2"
                            transform="rotate(48 48 175)"
                          >
                            RIGHT WING
                          </text>
                        </svg>
                      </div>

                      {/* Central Fuselage Tube */}
                      <div className="relative z-10 w-[360px] sm:w-[440px] border-x-2 border-light-outline-variant bg-light-surface px-2.5 sm:px-4 py-2 flex flex-col gap-3 shadow-sm">
                        {CABIN_CONFIGS.map((cabin) => {
                          const style = CABIN_STYLES[cabin.id];
                          const isBookedCabin = cabin.id === search.cabinClass;
                          const cabinRows = allLegRows.filter(
                            (r) => r[0] && r[0].row >= cabin.startRow && r[0].row <= cabin.endRow,
                          );

                          return (
                            <div
                              key={cabin.id}
                              ref={(el) => {
                                cabinRefs.current[cabin.id] = el;
                              }}
                              className="flex flex-col gap-1.5"
                            >
                              {/* Cabin separator lavatories / exits */}
                              {cabin.id === 'Business' && <LavatoryRow label="Galley & Lavatories" />}
                              {cabin.id === 'Premium Economy' && (
                                <>
                                  <ExitMarkers label="Door 2 · Mid Exit" />
                                  <LavatoryRow label="Mid Galley" />
                                </>
                              )}
                              {cabin.id === 'Economy' && <LavatoryRow label="Cabin Divider" />}

                              {/* Cabin Label Banner */}
                              <div
                                className={`px-3 py-1.5 rounded border flex items-center justify-between gap-2 ${style.headerClass} ${
                                  !isBookedCabin ? 'opacity-75' : ''
                                }`}
                              >
                                <div className="flex flex-col">
                                  <span className="font-headline text-xs font-bold leading-tight">
                                    {cabin.label} · {cabin.rowRangeLabel}
                                  </span>
                                  <span className="text-[10px] opacity-80">
                                    Layout {cabin.layoutLabel} · {style.badgeText}
                                  </span>
                                </div>
                                {isBookedCabin ? (
                                  <span className="px-2 py-0.5 rounded bg-brand-blue text-white text-[10px] font-semibold whitespace-nowrap">
                                    Your class
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold opacity-80 whitespace-nowrap">
                                    <Lock className="w-3 h-3" aria-hidden="true" />
                                    <span>Locked</span>
                                  </span>
                                )}
                              </div>

                              {/* Column Letters Header */}
                              <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] font-semibold text-light-on-surface-variant py-0.5">
                                <div className="flex items-center justify-center gap-1">
                                  {cabin.leftCols.map((c) => (
                                    <span
                                      key={c}
                                      className={`text-center ${style.seatSize.split(' ')[0]} ${style.seatSize.split(' ')[2]}`}
                                    >
                                      {c}
                                    </span>
                                  ))}
                                </div>
                                <span className="w-5 text-center text-[9px] opacity-60">#</span>
                                <div className="flex items-center justify-center gap-1">
                                  {cabin.centerCols.map((c) => (
                                    <span
                                      key={c}
                                      className={`text-center ${style.seatSize.split(' ')[0]} ${style.seatSize.split(' ')[2]}`}
                                    >
                                      {c}
                                    </span>
                                  ))}
                                </div>
                                <span className="w-5 text-center text-[9px] opacity-60">#</span>
                                <div className="flex items-center justify-center gap-1">
                                  {cabin.rightCols.map((c) => (
                                    <span
                                      key={c}
                                      className={`text-center ${style.seatSize.split(' ')[0]} ${style.seatSize.split(' ')[2]}`}
                                    >
                                      {c}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              {/* Seat Rows */}
                              <div className="flex flex-col gap-1.5">
                                {cabinRows.map((rowCells) => {
                                  const rowNum = rowCells[0]?.row;
                                  const showWingExit = cabin.id === 'Economy' && rowNum === 24;
                                  return (
                                    <div key={rowNum} className="flex flex-col gap-1">
                                      {showWingExit && (
                                        <>
                                          <LavatoryRow label="Mid-Cabin Lavatories" />
                                          <ExitMarkers label="Over-Wing Emergency Exit · Extra Legroom" />
                                        </>
                                      )}
                                      <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                                        {/* Left Bank */}
                                        <div className="flex items-center gap-1">
                                          {cabin.leftCols.map((col) =>
                                            renderSeatButton(
                                              rowCells.find((s) => s.col === col),
                                              cabin,
                                            ),
                                          )}
                                        </div>

                                        {/* Left Aisle + Row Number */}
                                        <span className="w-5 text-center text-[10px] font-medium text-light-on-surface-variant tabular-nums">
                                          {rowNum}
                                        </span>

                                        {/* Center Bank */}
                                        <div className="flex items-center gap-1">
                                          {cabin.centerCols.map((col) =>
                                            renderSeatButton(
                                              rowCells.find((s) => s.col === col),
                                              cabin,
                                            ),
                                          )}
                                        </div>

                                        {/* Right Aisle + Row Number */}
                                        <span className="w-5 text-center text-[10px] font-medium text-light-on-surface-variant tabular-nums">
                                          {rowNum}
                                        </span>

                                        {/* Right Bank */}
                                        <div className="flex items-center gap-1">
                                          {cabin.rightCols.map((col) =>
                                            renderSeatButton(
                                              rowCells.find((s) => s.col === col),
                                              cabin,
                                            ),
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}

                        <ExitMarkers label="Door 4 · Rear Exit" />
                        <LavatoryRow label="Rear Galley & Tail" />
                      </div>
                    </div>

                    {/* Tail Cone */}
                    <div className="w-[360px] sm:w-[440px] rounded-b-[110px] border-2 border-t-0 border-light-outline-variant bg-light-surface pb-7 pt-3 flex flex-col items-center shadow-sm relative z-10">
                      <div className="w-3 h-10 rounded-b-full bg-light-surface-container-high border border-light-outline-variant" />
                      <span className="text-[10px] font-bold tracking-[0.2em] text-light-on-surface-variant uppercase mt-2">
                        Tail
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'baggage' && (
              <div className="p-gutter-xl flex flex-col gap-gutter-md">
                {BAGGAGE_ADDONS.map((bag) => {
                  const checked = booking.extraBaggageIds.includes(bag.id);
                  return (
                    <label
                      key={bag.id}
                      className={`p-gutter-md rounded border flex items-center justify-between gap-gutter-md cursor-pointer ${
                        checked ? 'border-brand-blue bg-light-primary-container/30' : 'border-light-outline-variant'
                      }`}
                    >
                      <div className="flex items-start gap-gutter-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleId('extraBaggageIds', bag.id)}
                          className="mt-0.5 rounded text-light-primary"
                        />
                        <div>
                          <p className="text-sm font-semibold text-light-on-surface">{bag.label}</p>
                          <p className="text-xs text-light-on-surface-variant">{bag.description}</p>
                        </div>
                      </div>
                      <span className="font-headline text-sm font-bold tabular-nums shrink-0">
                        {formatINR(bag.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {activeTab === 'popular' && (
              <div className="p-gutter-xl flex flex-col gap-gutter-md">
                {POPULAR_ADDONS.map((item) => {
                  const checked = booking.popularAddonIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`p-gutter-md rounded border flex items-center justify-between gap-gutter-md cursor-pointer ${
                        checked ? 'border-brand-blue bg-light-primary-container/30' : 'border-light-outline-variant'
                      }`}
                    >
                      <div className="flex items-start gap-gutter-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleId('popularAddonIds', item.id)}
                          className="mt-0.5 rounded text-light-primary"
                        />
                        <div>
                          <p className="text-sm font-semibold text-light-on-surface">{item.label}</p>
                          <p className="text-xs text-light-on-surface-variant">{item.description}</p>
                        </div>
                      </div>
                      <span className="font-headline text-sm font-bold tabular-nums shrink-0">
                        {formatINR(item.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Mode 2: Single Optional List */}
        {booking.addonMode === 'list' && (
          <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-base font-bold text-light-on-surface">
              Optional Add-ons (Seat, Meal &amp; Baggage)
            </h2>
            {OPTIONAL_LIST_ADDONS.map((item) => {
              const checked = booking.listAddonIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`p-gutter-md rounded border flex items-center justify-between cursor-pointer ${
                    checked ? 'border-brand-blue bg-light-primary-container/30' : 'border-light-outline-variant'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleId('listAddonIds', item.id)}
                      className="rounded text-light-primary"
                    />
                    <span className="text-[13px] text-light-on-surface">{item.label}</span>
                  </span>
                  <span className="font-headline text-sm font-bold tabular-nums">{formatINR(item.price)}</span>
                </label>
              );
            })}
          </section>
        )}

        {/* Mode 3: Only when I ask */}
        {booking.addonMode === 'ask' && (
          <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-[15px] font-bold text-light-on-surface">Add-ons are hidden</h2>
              <p className="text-xs text-light-on-surface-variant mt-0.5">
                No seat, meal, or baggage is pre-selected. You can proceed straight to payment.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => onUpdateBooking({ addonMode: 'step' })}
                className="px-gutter-lg py-gutter-sm rounded-full border border-brand-blue text-light-primary text-xs font-semibold hover:bg-light-primary-container"
              >
                View add-ons
              </button>
              <button
                type="button"
                onClick={onSkipToPayment}
                className="px-gutter-xl py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-xs font-semibold hover:bg-brand-orange-hover"
              >
                Continue without add-ons
              </button>
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-center gap-gutter-lg">
          <button
            type="button"
            onClick={onGoToMeals}
            className="px-8 py-gutter-md rounded-full border border-brand-blue text-light-primary font-headline text-[14px] font-bold hover:bg-light-primary-container transition-colors"
          >
            Skip seat selection
          </button>
          <button
            type="button"
            onClick={onGoToMeals}
            className="px-12 py-gutter-md rounded-full bg-brand-orange text-light-on-primary font-headline text-[15px] font-bold hover:bg-brand-orange-hover shadow-md transition-colors"
          >
            Continue Booking
          </button>
        </div>
      </div>

      {/* Right Sticky Sidebar */}
      <PriceSummarySidebar
        search={search}
        breakdown={breakdown}
        promoCode={booking.promoCode}
        ctaLabel="Continue Booking"
        onCtaClick={onGoToMeals}
      />
    </main>
  );
}
