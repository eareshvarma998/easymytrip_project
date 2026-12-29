import { useState } from 'react';
import {
  Armchair,
  Beef,
  Flower2,
  Leaf,
  Luggage,
  Sandwich,
  Tag,
  Utensils,
  Soup,
} from 'lucide-react';
import {
  BAGGAGE_ADDONS,
  MEALS,
  OPTIONAL_LIST_ADDONS,
  POPULAR_ADDONS,
  formatINR,
} from '../data/flights';
import { BookingState, MealItem, SearchState } from '../types';
import { PriceBreakdown } from '../utils/pricing';
import { AddonPreferenceBar, TravellerSummaryCard } from './AddonShared';
import { PriceSummarySidebar } from './PriceSummarySidebar';

interface MealSelectionScreenProps {
  search: SearchState;
  booking: BookingState;
  breakdown: PriceBreakdown;
  onUpdateBooking: (patch: Partial<BookingState>) => void;
  onEditTravellers: () => void;
  onGoToSeats: () => void;
  onContinueToPayment: () => void;
}

function MealIcon({ iconKey }: { iconKey: MealItem['iconKey'] }) {
  switch (iconKey) {
    case 'eco':
      return <Leaf className="w-5 h-5" aria-hidden="true" />;
    case 'lunch':
      return <Utensils className="w-5 h-5" aria-hidden="true" />;
    case 'rice':
      return <Soup className="w-5 h-5" aria-hidden="true" />;
    case 'sandwich':
      return <Sandwich className="w-5 h-5" aria-hidden="true" />;
    case 'spa':
      return <Flower2 className="w-5 h-5" aria-hidden="true" />;
    case 'nonveg':
      return <Beef className="w-5 h-5" aria-hidden="true" />;
  }
}

export function MealSelectionScreen({
  search,
  booking,
  breakdown,
  onUpdateBooking,
  onEditTravellers,
  onGoToSeats,
  onContinueToPayment,
}: MealSelectionScreenProps) {
  const [activeTab, setActiveTab] = useState<'meal' | 'baggage' | 'popular'>('meal');
  const [showVeg, setShowVeg] = useState(false);
  const [showNonVeg, setShowNonVeg] = useState(false);

  const visibleMeals = MEALS.filter((meal) => {
    if (!showVeg && !showNonVeg) return true;
    if (showVeg && meal.isVeg) return true;
    if (showNonVeg && !meal.isVeg) return true;
    return false;
  });

  const changeMealQty = (mealId: string, delta: number) => {
    const current = booking.mealQuantities[mealId] ?? 0;
    const next = Math.max(0, Math.min(4, current + delta));
    onUpdateBooking({
      mealQuantities: {
        ...booking.mealQuantities,
        [mealId]: next,
      },
    });
  };

  const toggleId = (field: 'extraBaggageIds' | 'popularAddonIds' | 'listAddonIds', id: string) => {
    const current = booking[field];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    onUpdateBooking({ [field]: next });
  };

  return (
    <main className="max-w-[1240px] mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start pb-20">
      {/* Left Column */}
      <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
        <TravellerSummaryCard search={search} booking={booking} onEdit={onEditTravellers} />

        <AddonPreferenceBar
          mode={booking.addonMode}
          onChangeMode={(addonMode) => onUpdateBooking({ addonMode })}
        />

        {/* Mode 1: Meal Grid */}
        {booking.addonMode === 'step' && (
          <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
            <div className="px-gutter-lg sm:px-gutter-xl border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-gutter-lg sm:gap-gutter-xl overflow-x-auto">
                <button
                  type="button"
                  onClick={onGoToSeats}
                  className="inline-flex items-center gap-1.5 py-gutter-md border-b-2 border-transparent text-light-on-surface-variant hover:text-light-primary text-sm font-semibold whitespace-nowrap"
                >
                  <Armchair className="w-4 h-4" />
                  <span>Seat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('meal')}
                  className={`inline-flex items-center gap-1.5 py-gutter-md border-b-2 text-sm font-semibold whitespace-nowrap ${
                    activeTab === 'meal'
                      ? 'border-brand-blue text-light-primary'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-primary'
                  }`}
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
                onClick={onContinueToPayment}
                className="text-xs font-semibold text-light-primary hover:underline py-2 whitespace-nowrap"
              >
                Skip to Payment
              </button>
            </div>

            {activeTab === 'meal' && (
              <div className="p-gutter-xl flex flex-col gap-gutter-lg">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-gutter-md py-1 rounded-full bg-brand-blue text-white text-xs font-semibold">
                    {search.fromCode}-{search.toCode}
                  </span>
                  <div className="flex items-center gap-gutter-lg text-xs font-semibold text-light-on-surface-variant">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showNonVeg}
                        onChange={(e) => setShowNonVeg(e.target.checked)}
                        className="rounded text-light-primary"
                      />
                      <span>Non Veg</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showVeg}
                        onChange={(e) => setShowVeg(e.target.checked)}
                        className="rounded text-light-primary"
                      />
                      <span>Veg</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                  {visibleMeals.map((meal) => {
                    const qty = booking.mealQuantities[meal.id] ?? 0;
                    return (
                      <div
                        key={meal.id}
                        className={`p-gutter-md rounded border flex items-center justify-between gap-gutter-sm transition-colors ${
                          qty > 0
                            ? 'border-brand-blue bg-light-primary-container/25'
                            : 'border-light-outline-variant bg-light-surface'
                        }`}
                      >
                        <div className="flex items-center gap-gutter-md min-w-0">
                          <div
                            className={`w-12 h-12 rounded flex items-center justify-center shrink-0 ${meal.badgeColor}`}
                          >
                            <MealIcon iconKey={meal.iconKey} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-light-on-surface truncate">
                              {meal.name}
                            </p>
                            <p className="font-headline text-xs font-bold text-light-on-surface tabular-nums mt-0.5">
                              {formatINR(meal.price)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center border border-light-outline-variant rounded bg-light-surface shrink-0">
                          <button
                            type="button"
                            onClick={() => changeMealQty(meal.id, -1)}
                            aria-label={`Remove one ${meal.name}`}
                            className="px-2.5 py-1 text-light-on-surface-variant hover:bg-light-surface-container font-semibold"
                          >
                            −
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">{qty}</span>
                          <button
                            type="button"
                            onClick={() => changeMealQty(meal.id, 1)}
                            aria-label={`Add one ${meal.name}`}
                            className="px-2.5 py-1 text-light-primary hover:bg-light-primary-container font-semibold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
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
              <h2 className="font-headline text-[15px] font-bold text-light-on-surface">
                Meal add-ons are hidden
              </h2>
              <p className="text-xs text-light-on-surface-variant mt-0.5">
                No meal is pre-selected. Proceed directly to payment whenever ready.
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
                onClick={onContinueToPayment}
                className="px-gutter-xl py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-xs font-semibold hover:bg-brand-orange-hover"
              >
                Continue without add-ons
              </button>
            </div>
          </section>
        )}

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onContinueToPayment}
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
        onCtaClick={onContinueToPayment}
      />
    </main>
  );
}
