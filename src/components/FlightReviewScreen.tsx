import { useState } from 'react';
import { Check, Leaf } from 'lucide-react';
import {
  DONATION_OPTIONS,
  FARE_OPTIONS,
  PROMO_OFFERS,
  PROTECTION_PLANS,
  formatDateShort,
  formatINR,
  getAirport,
  getDatePriceDelta,
  getFareById,
  getFlightById,
} from '../data/flights';
import { BookingState, SearchState, Traveller } from '../types';
import { PriceBreakdown } from '../utils/pricing';
import { PriceSummarySidebar } from './PriceSummarySidebar';

interface FlightReviewScreenProps {
  search: SearchState;
  booking: BookingState;
  breakdown: PriceBreakdown;
  onUpdateBooking: (patch: Partial<BookingState>) => void;
  onContinue: () => void;
  onShowToast: (msg: string) => void;
}

export function FlightReviewScreen({
  search,
  booking,
  breakdown,
  onUpdateBooking,
  onContinue,
  onShowToast,
}: FlightReviewScreenProps) {
  const [showLegDetails, setShowLegDetails] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState<'rules' | 'baggage' | null>(null);
  const [promoInput, setPromoInput] = useState(booking.promoCode ?? '');
  const [promoError, setPromoError] = useState('');
  const [showProtTip, setShowProtTip] = useState(false);
  const [validationError, setValidationError] = useState('');

  const flight = getFlightById(booking.selectedFlightId);
  const selectedFare = getFareById(booking.selectedFareId);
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
  const reviewFares = FARE_OPTIONS.filter((f) => f.family === 'economy');

  const handleApplyPromoInput = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      onUpdateBooking({ promoCode: null });
      setPromoError('');
      return;
    }
    const found = PROMO_OFFERS.find((o) => o.code === code);
    if (!found) {
      setPromoError('Invalid coupon code. Try BOOKNOW, EMTUPI, or EMTFIRST.');
      return;
    }
    setPromoError('');
    onUpdateBooking({ promoCode: found.code });
    onShowToast(`Promo code ${found.code} applied!`);
  };

  const handleTravellerChange = (idx: number, patch: Partial<Traveller>) => {
    const next = booking.travellers.map((t, i) => (i === idx ? { ...t, ...patch } : t));
    onUpdateBooking({ travellers: next });
    setValidationError('');
  };

  const handleContinueClick = () => {
    const missing = booking.travellers.some((t) => !t.firstName.trim() || !t.lastName.trim());
    if (missing) {
      setValidationError('Please enter first and last name for all travellers before continuing.');
      return;
    }
    setValidationError('');
    onContinue();
  };

  return (
    <main className="max-w-[1240px] mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start pb-20">
      {/* Left Column */}
      <div className="lg:col-span-8 flex flex-col gap-gutter-xl">
        {/* 1. Flight Detail Card */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <header className="px-gutter-xl py-gutter-md bg-light-primary-container border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-headline text-base font-bold text-light-on-surface">Flight Detail</h1>
            <span className="text-xs text-light-on-surface-variant">
              24×7 customer support · Lowest fares guaranteed
            </span>
          </header>

          <div className="p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div
                  className={`w-10 h-10 rounded ${flight.airlineColor} flex items-center justify-center text-white font-headline text-xs font-bold shrink-0`}
                >
                  {flight.airlineCode}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className="px-gutter-sm py-0.5 rounded bg-light-on-surface text-light-surface text-[11px] font-semibold">
                      DEPART
                    </span>
                    <span className="font-headline text-base font-bold text-light-on-surface">
                      {fromAirport.city} → {toAirport.city}
                    </span>
                    <span className="px-gutter-sm py-0.5 rounded bg-success-soft text-success text-[11px] font-semibold">
                      REFUNDABLE
                    </span>
                    <span className="px-gutter-sm py-0.5 rounded bg-light-surface-container text-light-on-surface text-[11px] font-semibold">
                      {selectedFare.name}
                    </span>
                  </div>
                  <p className="text-xs text-light-on-surface-variant mt-1">
                    {formatDateShort(search.departureDate)} · {flight.airline} · {search.cabinClass} ·{' '}
                    {flight.stopLabel} · {flight.duration} Total
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLegDetails((v) => !v)}
                className="px-gutter-md py-1 rounded border border-light-outline-variant text-xs font-semibold text-light-on-surface hover:border-brand-blue"
              >
                {showLegDetails ? 'Hide Details' : 'View Details >'}
              </button>
            </div>

            <div className="grid grid-cols-12 items-center gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
              <div className="col-span-4 sm:col-span-3">
                <p className="font-headline text-[22px] font-bold text-light-on-surface tabular-nums">
                  {flight.depTime}
                </p>
                <p className="text-sm font-semibold text-light-on-surface">
                  {fromAirport.city} {fromAirport.code}
                </p>
                <p className="text-xs text-light-on-surface-variant">
                  {formatDateShort(search.departureDate)} · {fromAirport.terminal}
                </p>
              </div>
              <div className="col-span-4 sm:col-span-6 text-center">
                <p className="text-xs text-light-on-surface-variant">
                  {flight.layoverCode
                    ? `${fromAirport.code} → ${flight.layoverCode}  •  ${flight.layoverCode} → ${toAirport.code}`
                    : `${fromAirport.code} → ${toAirport.code}`}
                </p>
                <div className="my-1.5 border-t border-light-outline-variant" />
                <span className="inline-block px-gutter-md py-0.5 rounded-full bg-light-surface-container text-xs text-light-on-surface-variant">
                  {flight.layoverCode
                    ? `Stop ${flight.stops} · ${flight.layoverCode} · ${flight.layoverDuration}`
                    : 'Non-stop flight'}
                </span>
              </div>
              <div className="col-span-4 sm:col-span-3 text-right">
                <p className="font-headline text-[22px] font-bold text-light-on-surface tabular-nums">
                  {flight.arrTime}
                </p>
                <p className="text-sm font-semibold text-light-on-surface">
                  {toAirport.city} {toAirport.code}
                </p>
                <p className="text-xs text-light-on-surface-variant">
                  {formatDateShort(search.departureDate)} · {toAirport.terminal}
                </p>
              </div>
            </div>

            {showLegDetails && (
              <div className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant text-xs text-light-on-surface-variant flex flex-col gap-1">
                <p className="font-semibold text-light-on-surface">
                  Flight {flight.flightNumber} · Airbus A320neo · {search.cabinClass}
                </p>
                <p>
                  {flight.layoverCode
                    ? `Connecting layover at ${flight.layoverCode} for ${flight.layoverDuration}. Check-in bags are tagged through to ${toAirport.code}.`
                    : `Direct flight from ${fromAirport.name} to ${toAirport.name}.`}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setActiveInfoTab(activeInfoTab === 'rules' ? null : 'rules')}
                className={`px-gutter-md py-1 rounded border text-xs font-semibold transition-colors ${
                  activeInfoTab === 'rules'
                    ? 'border-brand-blue bg-light-primary-container text-light-primary'
                    : 'border-light-outline-variant text-light-on-surface-variant hover:border-brand-blue'
                }`}
              >
                Fare rules
              </button>
              <button
                type="button"
                onClick={() => setActiveInfoTab(activeInfoTab === 'baggage' ? null : 'baggage')}
                className={`px-gutter-md py-1 rounded border text-xs font-semibold transition-colors ${
                  activeInfoTab === 'baggage'
                    ? 'border-brand-blue bg-light-primary-container text-light-primary'
                    : 'border-light-outline-variant text-light-on-surface-variant hover:border-brand-blue'
                }`}
              >
                Baggage
              </button>
            </div>

            {activeInfoTab === 'rules' && (
              <div className="p-gutter-md rounded bg-light-primary-container/50 border border-brand-blue/20 text-xs text-light-on-surface flex flex-col gap-1">
                <p>
                  <strong>Cancellation:</strong> {selectedFare.cancellation} (up to 3 hrs before departure)
                </p>
                <p>
                  <strong>Date Change:</strong> {selectedFare.dateChange} + fare difference
                </p>
              </div>
            )}
            {activeInfoTab === 'baggage' && (
              <div className="p-gutter-md rounded bg-light-primary-container/50 border border-brand-blue/20 text-xs text-light-on-surface flex flex-col gap-1">
                <p>
                  <strong>Cabin:</strong> 7 Kgs per adult (1 piece, max 55×35×25 cm)
                </p>
                <p>
                  <strong>Check-in:</strong> {selectedFare.checkinBaggage} per adult
                </p>
              </div>
            )}
          </div>
        </section>

        {/* 2. More Fares Selector */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <header className="px-gutter-xl py-gutter-md bg-light-primary-container border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-base font-bold text-light-on-surface">More Fares</h2>
            <span className="text-xs text-light-primary">Swipe to compare – pick the one that fits.</span>
          </header>
          <div className="p-gutter-xl grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {reviewFares.map((fare) => {
              const selected = booking.selectedFareId === fare.id;
              return (
                <div
                  key={fare.id}
                  className={`relative rounded-md bg-light-surface p-gutter-lg flex flex-col justify-between gap-gutter-md ${
                    selected
                      ? 'border-2 border-brand-blue'
                      : 'border border-light-outline-variant'
                  }`}
                >
                  {fare.recommended && (
                    <span className="absolute -top-2.5 right-3 px-gutter-sm py-0.5 rounded bg-promo-pink text-white text-[11px] font-semibold">
                      RECOMMENDED
                    </span>
                  )}
                  <div>
                    <p className="text-xs font-semibold text-light-on-surface uppercase">{fare.name}</p>
                    <p className="font-headline text-lg font-bold text-light-on-surface tabular-nums mt-1">
                      {formatINR(baseFlightPrice + fare.priceDelta)}
                    </p>
                    <ul className="mt-gutter-md flex flex-col gap-1.5 text-xs text-light-on-surface-variant">
                      <li>✓ 7 Kgs Cabin baggage</li>
                      <li>✓ {fare.checkinBaggage}</li>
                      <li>• Cancellation: {fare.cancellation}</li>
                      <li>• Date Change: {fare.dateChange}</li>
                      <li className={fare.mealsIncluded || fare.freeCancellationIncluded ? 'text-success font-semibold' : ''}>
                        {fare.freeCancellationIncluded
                          ? '✓ Free Cancellation Included'
                          : fare.mealsIncluded
                            ? '✓ Complimentary meal & seat'
                            : '• Paid Meal & Paid Seat'}
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateBooking({
                        selectedFareId: fare.id,
                        selectedFareName: fare.name,
                        selectedFareFamily: fare.family,
                      })
                    }
                    className={`w-full py-gutter-sm rounded text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                      selected
                        ? 'bg-brand-blue text-white'
                        : 'border border-brand-blue text-light-primary hover:bg-light-primary-container'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    <span>{selected ? 'Selected' : 'Select'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Hassle-Free Journeys Guaranteed */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <header className="px-gutter-xl py-gutter-md bg-promo-purple/10 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-base font-bold text-light-on-surface">
                Hassle-Free Journeys Guaranteed.
              </h2>
              <p className="text-xs text-light-on-surface-variant">
                Select Exclusive Services to Enjoy Smooth &amp; Seamless Journeys Like Never Before!
              </p>
            </div>
            <span className="px-gutter-md py-1 rounded-full bg-promo-purple text-white text-xs font-semibold">
              Flat 40% OFF
            </span>
          </header>

          <div className="p-gutter-xl flex flex-col gap-gutter-md">
            {PROTECTION_PLANS.map((plan) => {
              const checked = booking.protectionPlanId === plan.id;
              return (
                <label
                  key={plan.id}
                  className={`p-gutter-md rounded-md border flex items-center justify-between gap-gutter-md cursor-pointer transition-colors ${
                    checked
                      ? 'border-brand-blue bg-light-primary-container/30'
                      : 'border-light-outline-variant hover:border-brand-blue'
                  }`}
                >
                  <div className="flex items-start gap-gutter-md">
                    <input
                      type="radio"
                      name="protection"
                      checked={checked}
                      onChange={() => onUpdateBooking({ protectionPlanId: plan.id })}
                      className="mt-1 text-light-primary"
                    />
                    <div>
                      <p className="text-sm font-semibold text-light-on-surface">
                        {plan.title}
                        {plan.tip && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShowProtTip((v) => !v);
                            }}
                            className="text-light-primary text-xs font-normal ml-2 hover:underline"
                          >
                            What is this?
                          </button>
                        )}
                      </p>
                      <p className="text-xs text-light-on-surface-variant mt-0.5">{plan.description}</p>
                      {plan.tip && showProtTip && (
                        <p className="text-xs text-light-primary mt-1 font-medium">{plan.tip}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <span className="text-xs text-light-outline line-through mr-1.5">
                      {formatINR(plan.originalPrice)}
                    </span>
                    <span className="font-headline text-base font-bold text-light-on-surface">
                      {formatINR(plan.price)}
                    </span>
                  </div>
                </label>
              );
            })}
            {booking.protectionPlanId !== 'none' && (
              <button
                type="button"
                onClick={() => onUpdateBooking({ protectionPlanId: 'none' })}
                className="self-start text-xs font-semibold text-light-on-surface-variant hover:text-light-primary"
              >
                Remove journey protection
              </button>
            )}
          </div>
        </section>

        {/* 4. Foundation Donation */}
        <section className="p-gutter-xl rounded-md bg-success-soft border border-success/30 flex items-center justify-between gap-gutter-lg">
          <div>
            <h2 className="font-headline text-[15px] font-bold text-light-on-surface">
              Help us preserve India&apos;s Heritage &amp; Green Spaces!
            </h2>
            <p className="text-xs text-light-on-surface-variant mt-1">
              Support the EaseMyTrip Foundation and donate to maintain greenery &amp; cleanliness across parks and ASI
              monuments.
            </p>
            <div className="mt-gutter-md flex flex-wrap items-center gap-gutter-sm">
              {DONATION_OPTIONS.map((amt) => {
                const active = booking.donationAmount === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() =>
                      onUpdateBooking({ donationAmount: active ? 0 : amt })
                    }
                    className={`px-gutter-lg py-1 rounded-full border text-xs font-semibold tabular-nums transition-colors ${
                      active
                        ? 'border-brand-blue bg-light-primary-container text-light-primary'
                        : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:border-brand-blue'
                    }`}
                  >
                    ₹ {amt}
                  </button>
                );
              })}
            </div>
          </div>
          <Leaf className="w-10 h-10 text-success shrink-0 hidden sm:block" aria-hidden="true" />
        </section>

        {/* 5. Travel Insurance (ACKO) */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <header className="px-gutter-xl py-gutter-md bg-promo-purple/10 border-b border-light-outline-variant flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[15px] font-bold text-light-on-surface">
                Add Travel Insurance and Secure your Trip with ACKO ₹ 249/Person
              </h2>
              <p className="text-xs text-light-on-surface-variant">
                (Upon Selecting Travel Insurance, You accept the Terms and Conditions of the travel insurance policy)
              </p>
            </div>
            <span className="font-headline text-[15px] font-bold text-promo-purple shrink-0">ACKO &gt;</span>
          </header>
          <div className="p-gutter-xl flex flex-col gap-gutter-sm">
            <label className="flex flex-wrap items-center gap-gutter-sm cursor-pointer">
              <input
                type="radio"
                name="insurance"
                checked={booking.insuranceSelected}
                onChange={() => onUpdateBooking({ insuranceSelected: true })}
                className="text-light-primary"
              />
              <span className="text-[13px] text-light-on-surface">
                Yes, I want to secure my trip with insurance.
              </span>
              <span className="px-gutter-sm py-0.5 rounded bg-success-soft text-success text-xs font-medium">
                Over 35% of travellers choose protection
              </span>
            </label>
            <label className="flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="radio"
                name="insurance"
                checked={!booking.insuranceSelected}
                onChange={() => onUpdateBooking({ insuranceSelected: false })}
                className="text-light-primary"
              />
              <span className="text-[13px] text-light-on-surface">No, I do not want to insure my trip</span>
            </label>
          </div>
        </section>

        {/* 6. Travellers Details Form */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <header className="px-gutter-xl py-gutter-md bg-light-primary-container border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-base font-bold text-light-on-surface">Travellers Details</h2>
            <span className="text-xs text-light-on-surface-variant">
              Name should be same as in government ID proof
            </span>
          </header>

          <div className="p-gutter-xl flex flex-col gap-gutter-lg">
            {booking.travellers.map((trav, idx) => (
              <div key={trav.id} className="flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <input type="checkbox" checked readOnly className="rounded text-light-primary" />
                  <span className="text-[15px] font-semibold text-light-on-surface">
                    {trav.type} {idx + 1}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-md">
                  <label className="sm:col-span-2 flex flex-col gap-1">
                    <span className="text-xs font-semibold text-light-on-surface">Title</span>
                    <select
                      value={trav.title}
                      onChange={(e) =>
                        handleTravellerChange(idx, {
                          title: e.target.value as Traveller['title'],
                        })
                      }
                      className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-[13px] bg-light-surface focus:outline-none focus:border-brand-blue"
                    >
                      <option value="Mr">Mr</option>
                      <option value="Ms">Ms</option>
                      <option value="Mrs">Mrs</option>
                      <option value="Master">Master</option>
                    </select>
                  </label>
                  <label className="sm:col-span-5 flex flex-col gap-1">
                    <span className="text-xs font-semibold text-light-on-surface">
                      (First Name &amp; Middle name, if any)
                    </span>
                    <input
                      type="text"
                      value={trav.firstName}
                      onChange={(e) => handleTravellerChange(idx, { firstName: e.target.value })}
                      className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-[13px] focus:outline-none focus:border-brand-blue"
                    />
                  </label>
                  <label className="sm:col-span-5 flex flex-col gap-1">
                    <span className="text-xs font-semibold text-light-on-surface">Last Name</span>
                    <input
                      type="text"
                      value={trav.lastName}
                      onChange={(e) => handleTravellerChange(idx, { lastName: e.target.value })}
                      className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-[13px] focus:outline-none focus:border-brand-blue"
                    />
                  </label>
                </div>
              </div>
            ))}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
              <label className="sm:col-span-6 flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">Email Id (Optional)</span>
                <input
                  type="email"
                  value={booking.contactEmail}
                  onChange={(e) => onUpdateBooking({ contactEmail: e.target.value })}
                  className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-[13px] focus:outline-none focus:border-brand-blue"
                />
              </label>
              <label className="sm:col-span-6 flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">Contact Number (Optional)</span>
                <input
                  type="tel"
                  value={booking.contactPhone}
                  onChange={(e) => onUpdateBooking({ contactPhone: e.target.value })}
                  className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-[13px] tabular-nums focus:outline-none focus:border-brand-blue"
                />
              </label>
            </div>

            {validationError && (
              <p className="text-xs font-semibold text-light-error">{validationError}</p>
            )}
          </div>
        </section>
      </div>

      {/* Right Sticky Sidebar */}
      <PriceSummarySidebar
        search={search}
        breakdown={breakdown}
        promoCode={booking.promoCode}
        ctaLabel="Continue Booking"
        onCtaClick={handleContinueClick}
      >
        <div className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <header className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-b border-light-outline-variant">
            <h2 className="font-headline text-[15px] font-bold text-light-on-surface">
              Offers &amp; Promo Code
            </h2>
          </header>
          <div className="p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex gap-gutter-xs">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="ENTER COUPON CODE"
                className="flex-1 rounded border border-light-outline-variant px-gutter-md py-gutter-xs font-mono text-xs uppercase focus:outline-none focus:border-brand-blue"
              />
              <button
                type="button"
                onClick={handleApplyPromoInput}
                className="px-gutter-md py-gutter-xs rounded text-light-primary text-xs font-semibold hover:bg-light-primary-container"
              >
                Apply
              </button>
            </div>
            {promoError && <p className="text-[11px] text-light-error">{promoError}</p>}

            {PROMO_OFFERS.slice(0, 2).map((offer) => {
              const active = booking.promoCode === offer.code;
              return (
                <label
                  key={offer.code}
                  className={`p-gutter-sm rounded border flex items-start justify-between cursor-pointer transition-colors ${
                    active
                      ? 'border-brand-blue bg-light-primary-container/40'
                      : 'border-light-outline-variant hover:border-brand-blue'
                  }`}
                >
                  <div className="flex items-start gap-gutter-sm">
                    <input
                      type="radio"
                      name="promo"
                      checked={active}
                      onChange={() => {
                        setPromoInput(offer.code);
                        setPromoError('');
                        onUpdateBooking({ promoCode: offer.code });
                        onShowToast(`Promo code ${offer.code} applied!`);
                      }}
                      className="mt-0.5 text-light-primary"
                    />
                    <div>
                      <p className="font-mono text-[13px] font-semibold text-light-on-surface">
                        {offer.code}
                      </p>
                      <p className="text-xs text-light-on-surface-variant">{offer.description}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-light-primary shrink-0">
                    {active ? 'Applied' : 'Apply'}
                  </span>
                </label>
              );
            })}
            {booking.promoCode && (
              <button
                type="button"
                onClick={() => {
                  setPromoInput('');
                  onUpdateBooking({ promoCode: null });
                }}
                className="self-start text-[11px] font-semibold text-light-on-surface-variant hover:text-light-primary"
              >
                Remove coupon
              </button>
            )}
          </div>
        </div>
      </PriceSummarySidebar>
    </main>
  );
}
