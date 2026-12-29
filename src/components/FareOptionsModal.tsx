import { useState } from 'react';
import {
  Armchair,
  ArrowLeft,
  CalendarClock,
  CircleX,
  LifeBuoy,
  Luggage,
  Utensils,
  X,
} from 'lucide-react';
import {
  FARE_OPTIONS,
  formatDateShort,
  formatINR,
  getAirport,
  getDatePriceDelta,
} from '../data/flights';
import { FareOption, Flight, SearchState } from '../types';

interface FareOptionsModalProps {
  open: boolean;
  flight: Flight;
  search: SearchState;
  onClose: () => void;
  onOpenHelp: () => void;
  onSelectFare: (fare: FareOption, cfarAdded: boolean) => void;
}

export function FareOptionsModal({
  open,
  flight,
  search,
  onClose,
  onOpenHelp,
  onSelectFare,
}: FareOptionsModalProps) {
  const [family, setFamily] = useState<'economy' | 'upfront'>('economy');
  const [cfarByFare, setCfarByFare] = useState<Record<string, boolean>>({});
  const [tipText, setTipText] = useState(
    'Compare Saver (lowest fare), FlexiPlus (free meal & seat + low change fee), and EMTExclusive (free cancellation + travel insurance).',
  );

  if (!open) return null;

  const fromAirport = getAirport(search.fromCode);
  const toAirport = getAirport(search.toCode);
  const dateDelta = getDatePriceDelta(search.departureDate);
  const cabinMultiplier =
    search.cabinClass === 'Premium Economy'
      ? 1.35
      : search.cabinClass === 'Business'
        ? 2.2
        : search.cabinClass === 'First'
          ? 3.1
          : 1;

  const baseFlightPrice = Math.round((flight.basePrice + dateDelta) * cabinMultiplier);
  const familyFares = FARE_OPTIONS.filter((f) => f.family === family);
  const economyMin = baseFlightPrice;
  const upfrontMin = baseFlightPrice + 4200;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/55 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fare-modal-title"
    >
      {/* Top Utility Bar matching Stitch design */}
      <div className="bg-light-surface border-b border-light-outline-variant px-gutter-lg sm:px-gutter-xl py-gutter-sm flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Flight Results</span>
        </button>
        <button
          type="button"
          onClick={onOpenHelp}
          className="inline-flex items-center gap-1.5 px-gutter-md py-1 rounded-full border border-brand-blue bg-light-primary-container text-light-primary text-xs font-semibold"
        >
          <LifeBuoy className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Need help?</span>
        </button>
      </div>

      {/* Centered Modal Container */}
      <div className="flex-1 flex items-center justify-center p-gutter-lg sm:p-gutter-xl">
        <div
          className="w-full max-w-[1160px] bg-light-surface rounded-md shadow-2xl border border-light-outline-variant overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="px-gutter-xl py-gutter-lg border-b border-light-outline-variant flex items-center justify-between">
            <h1 id="fare-modal-title" className="font-headline text-lg font-bold text-light-on-surface">
              More Fare Options Available
            </h1>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close fare options"
              className="w-8 h-8 rounded-full bg-light-surface-container text-light-on-surface-variant flex items-center justify-center hover:bg-light-surface-container-high"
            >
              <X className="w-4 h-4" />
            </button>
          </header>

          <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
            {/* Flight Strip */}
            <div className="p-gutter-md rounded-md border border-light-outline-variant flex items-center gap-gutter-md">
              <div
                className={`w-10 h-10 rounded ${flight.airlineColor} flex items-center justify-center text-white font-headline text-xs font-bold shrink-0`}
              >
                {flight.airlineCode}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="font-headline text-base font-bold text-light-on-surface">
                    {fromAirport.city} → {toAirport.city}
                  </span>
                  <span className="px-gutter-sm py-0.5 rounded-full bg-light-primary-container text-light-primary text-xs font-semibold">
                    Onwards Flight
                  </span>
                </div>
                <p className="text-xs text-light-on-surface-variant mt-0.5">
                  {formatDateShort(search.departureDate)} · {flight.depTime} - {flight.arrTime} · {flight.airline}
                </p>
              </div>
            </div>

            {/* Fare Family Tabs */}
            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => setFamily('economy')}
                className={`px-gutter-xl py-gutter-md rounded-md border text-left transition-colors ${
                  family === 'economy'
                    ? 'border-2 border-brand-blue bg-light-surface'
                    : 'border-light-outline-variant bg-light-surface hover:border-brand-blue'
                }`}
              >
                <p className="font-headline text-[15px] font-bold text-light-on-surface">Economy</p>
                <p className="text-xs text-light-on-surface-variant">Affordable and value for money</p>
                <p className="font-headline text-[15px] font-bold text-light-primary tabular-nums mt-1">
                  From {formatINR(economyMin)}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFamily('upfront')}
                className={`relative px-gutter-xl py-gutter-md rounded-md border text-left transition-colors ${
                  family === 'upfront'
                    ? 'border-2 border-brand-blue bg-light-surface'
                    : 'border-light-outline-variant bg-light-surface hover:border-brand-blue'
                }`}
              >
                <span className="absolute -top-2.5 right-3 px-gutter-sm py-0.5 rounded bg-promo-purple text-white text-[11px] font-semibold">
                  RECOMMENDED
                </span>
                <p className="font-headline text-[15px] font-bold text-light-on-surface">
                  {flight.airline} Upfront
                </p>
                <p className="text-xs text-light-on-surface-variant">
                  Comfortable seats and complimentary meals
                </p>
                <p className="font-headline text-[15px] font-bold text-light-primary tabular-nums mt-1">
                  From {formatINR(upfrontMin)}
                </p>
              </button>
            </div>

            {/* 4-Column Comparison Grid */}
            <div className="border border-brand-blue rounded-md p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              {/* Feature Labels Column (desktop) */}
              <div className="hidden lg:flex lg:col-span-3 pt-28 flex-col gap-gutter-lg">
                <div className="flex items-center gap-gutter-sm py-gutter-sm border-b border-light-outline-variant">
                  <Luggage className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
                  <span className="text-xs font-semibold text-light-on-surface">Baggage</span>
                </div>
                <div className="flex items-center justify-between py-gutter-sm border-b border-light-outline-variant">
                  <div className="flex items-center gap-gutter-sm">
                    <CircleX className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
                    <span className="text-xs font-semibold text-light-on-surface">Cancellation</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setTipText(
                        'Cancellation fee is the airline penalty deducted if you cancel your ticket before departure.',
                      )
                    }
                    className="text-light-primary text-xs hover:underline"
                  >
                    What is this?
                  </button>
                </div>
                <div className="flex items-center justify-between py-gutter-sm border-b border-light-outline-variant">
                  <div className="flex items-center gap-gutter-sm">
                    <CalendarClock className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
                    <span className="text-xs font-semibold text-light-on-surface">Date Change</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setTipText(
                        'Date Change fee applies when rescheduling your flight to a different travel date or time.',
                      )
                    }
                    className="text-light-primary text-xs hover:underline"
                  >
                    What is this?
                  </button>
                </div>
                <div className="flex items-center gap-gutter-sm py-gutter-sm border-b border-light-outline-variant">
                  <Utensils className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
                  <span className="text-xs font-semibold text-light-on-surface">Meals</span>
                </div>
                <div className="flex items-center gap-gutter-sm py-gutter-sm">
                  <Armchair className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
                  <span className="text-xs font-semibold text-light-on-surface">Seat</span>
                </div>
              </div>

              {/* 3 Fare Columns */}
              {familyFares.map((fare) => {
                const displayPrice = baseFlightPrice + fare.priceDelta;
                const cfarChecked = !!cfarByFare[fare.id];
                return (
                  <article
                    key={fare.id}
                    className={`relative lg:col-span-3 rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md ${
                      fare.recommended
                        ? 'border border-brand-blue bg-light-primary-container/25'
                        : 'border border-light-outline-variant bg-light-surface'
                    }`}
                  >
                    {fare.recommended && (
                      <span className="absolute -top-2.5 right-4 px-gutter-sm py-0.5 rounded bg-promo-pink text-white text-[11px] font-semibold">
                        RECOMMENDED
                      </span>
                    )}

                    <div>
                      <h2 className="font-headline text-base font-bold text-light-on-surface">
                        {fare.name}
                      </h2>
                      <p className="font-headline text-lg font-bold text-light-primary tabular-nums mt-1">
                        {formatINR(displayPrice)}
                      </p>
                      <div className="mt-2 px-gutter-sm py-1 rounded bg-success-soft text-xs text-light-on-surface truncate">
                        {fare.promoText}
                      </div>

                      <div className="mt-gutter-lg flex flex-col gap-gutter-lg text-[13px] text-light-on-surface">
                        <p className="py-gutter-sm border-b border-light-outline-variant">
                          {fare.cabinBaggage}
                        </p>
                        <p className="py-gutter-sm border-b border-light-outline-variant tabular-nums">
                          {fare.cancellation}
                        </p>
                        <p className="py-gutter-sm border-b border-light-outline-variant tabular-nums">
                          {fare.dateChange}
                        </p>
                        <p
                          className={`py-gutter-sm border-b border-light-outline-variant ${
                            fare.mealsIncluded ? 'font-semibold text-success' : ''
                          }`}
                        >
                          {fare.meals}
                        </p>
                        <p className={`py-gutter-sm ${fare.seatIncluded ? 'font-semibold text-success' : ''}`}>
                          {fare.seat}
                        </p>
                      </div>

                      {fare.insuranceIncluded && (
                        <div className="mt-gutter-md p-gutter-sm rounded bg-warning-soft border border-warning/40 text-xs text-light-on-surface">
                          Travel Insurance for your Trip Included!
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-gutter-sm">
                      {fare.freeCancellationIncluded ? (
                        <div className="p-gutter-sm rounded bg-success-soft border border-success/30 text-xs text-light-on-surface">
                          <span className="font-semibold text-success">Free Cancellation Included</span> · Get
                          100% Refund*
                        </div>
                      ) : (
                        <label className="p-gutter-sm rounded bg-light-primary-container/60 border border-light-outline-variant flex items-start gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={cfarChecked}
                            onChange={(e) =>
                              setCfarByFare((prev) => ({ ...prev, [fare.id]: e.target.checked }))
                            }
                            className="mt-0.5 rounded text-light-primary"
                          />
                          <span className="text-xs text-light-on-surface">
                            Add Cancellation for Any Reason · Get 100% Refund* (+₹499)
                          </span>
                        </label>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectFare(fare, cfarChecked)}
                        className="w-full py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-center text-sm font-semibold hover:bg-brand-orange-hover transition-colors"
                      >
                        Book Now
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Inline On-Screen Tip Banner */}
            <div className="p-gutter-md rounded bg-light-primary-container border border-brand-blue/30">
              <p className="text-xs text-light-on-surface">
                <strong>What is this?</strong> {tipText}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
