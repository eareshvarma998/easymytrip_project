import { useState } from 'react';
import { formatINR } from '../data/flights';
import { PriceBreakdown } from '../utils/pricing';
import { SearchState } from '../types';

interface PriceSummarySidebarProps {
  search: SearchState;
  breakdown: PriceBreakdown;
  promoCode?: string | null;
  highlightTotal?: boolean;
  children?: React.ReactNode;
  ctaLabel?: string;
  onCtaClick?: () => void;
}

export function PriceSummarySidebar({
  search,
  breakdown,
  promoCode,
  highlightTotal = false,
  children,
  ctaLabel,
  onCtaClick,
}: PriceSummarySidebarProps) {
  const [showOthersDetail, setShowOthersDetail] = useState(false);

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-gutter-lg">
      <div className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
        <header className="px-gutter-lg py-gutter-md bg-light-primary-container border-b border-light-outline-variant flex items-center justify-between gap-2">
          <h2 className="font-headline text-base font-bold text-light-on-surface">Price Summary</h2>
          <span className="text-xs text-light-on-surface-variant whitespace-nowrap">
            {search.adults} Adult · {search.children} Child · {search.infants} Infant
          </span>
        </header>

        <div className="p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex justify-between text-[13px]">
            <span className="text-light-on-surface-variant">
              Adult × {search.adults}
              {search.children > 0 ? ` + Child × ${search.children}` : ''}
              {search.infants > 0 ? ` + Infant × ${search.infants}` : ''}
            </span>
            <span className="tabular-nums text-light-on-surface">{formatINR(breakdown.totalBaseFare)}</span>
          </div>

          <div className="flex justify-between text-[13px]">
            <span className="text-light-on-surface-variant">Taxes &amp; Services Fees</span>
            <span className="tabular-nums text-light-on-surface">{formatINR(breakdown.totalTaxes)}</span>
          </div>

          {breakdown.seatDetails.length > 0 && (
            <div className="pt-1 pb-1 border-t border-light-outline-variant/60 flex flex-col gap-1">
              <div className="flex justify-between text-[13px] font-medium">
                <span className="text-light-on-surface">
                  Seats ({breakdown.seatDetails.length})
                </span>
                <span className="tabular-nums text-light-on-surface">
                  {breakdown.seatFee === 0 ? 'Free' : formatINR(breakdown.seatFee)}
                </span>
              </div>
              {breakdown.seatDetails.map((item) => (
                <div
                  key={`${item.legKey}-${item.travellerId}`}
                  className="flex justify-between text-xs text-light-on-surface-variant pl-2"
                >
                  <span className="truncate pr-2">
                    {item.travellerName} · <strong className="font-mono text-light-on-surface">{item.seatCode}</strong> ({item.legKey === 'LEG-1' ? 'Seg 1' : 'Seg 2'})
                  </span>
                  <span className="tabular-nums shrink-0">
                    {item.price === 0 ? 'Free' : formatINR(item.price)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {breakdown.othersTotal - breakdown.seatFee > 0 && (
            <div>
              <button
                type="button"
                onClick={() => setShowOthersDetail((v) => !v)}
                className="w-full flex justify-between text-[13px] text-left hover:text-light-primary transition-colors"
              >
                <span className="text-light-on-surface-variant">
                  Others {showOthersDetail ? '−' : '+'}
                </span>
                <span className="tabular-nums text-light-on-surface">
                  {formatINR(breakdown.othersTotal - breakdown.seatFee)}
                </span>
              </button>
              {showOthersDetail && (
                <div className="mt-1.5 pl-3 flex flex-col gap-1 text-xs text-light-on-surface-variant border-l border-light-outline-variant">
                  {breakdown.cfarFee > 0 && (
                    <div className="flex justify-between">
                      <span>Cancellation Protection</span>
                      <span className="tabular-nums">{formatINR(breakdown.cfarFee)}</span>
                    </div>
                  )}
                  {breakdown.protectionFee > 0 && (
                    <div className="flex justify-between">
                      <span>EaseFly / Journey Plan</span>
                      <span className="tabular-nums">{formatINR(breakdown.protectionFee)}</span>
                    </div>
                  )}
                  {breakdown.insuranceFee > 0 && (
                    <div className="flex justify-between">
                      <span>ACKO Travel Insurance</span>
                      <span className="tabular-nums">{formatINR(breakdown.insuranceFee)}</span>
                    </div>
                  )}
                  {breakdown.baggageProtectionFee > 0 && (
                    <div className="flex justify-between">
                      <span>Baggage Tracking Protection</span>
                      <span className="tabular-nums">{formatINR(breakdown.baggageProtectionFee)}</span>
                    </div>
                  )}
                  {breakdown.mealFee > 0 && (
                    <div className="flex justify-between">
                      <span>In-flight Meals</span>
                      <span className="tabular-nums">{formatINR(breakdown.mealFee)}</span>
                    </div>
                  )}
                  {breakdown.extraBaggageFee > 0 && (
                    <div className="flex justify-between">
                      <span>Extra Baggage</span>
                      <span className="tabular-nums">{formatINR(breakdown.extraBaggageFee)}</span>
                    </div>
                  )}
                  {breakdown.popularAddonsFee > 0 && (
                    <div className="flex justify-between">
                      <span>Popular Add-ons</span>
                      <span className="tabular-nums">{formatINR(breakdown.popularAddonsFee)}</span>
                    </div>
                  )}
                  {breakdown.listAddonsFee > 0 && (
                    <div className="flex justify-between">
                      <span>Optional List Add-ons</span>
                      <span className="tabular-nums">{formatINR(breakdown.listAddonsFee)}</span>
                    </div>
                  )}
                  {breakdown.donationFee > 0 && (
                    <div className="flex justify-between">
                      <span>Foundation Donation</span>
                      <span className="tabular-nums">{formatINR(breakdown.donationFee)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {breakdown.specialFareDiscount > 0 && (
            <div className="flex justify-between text-[13px] text-success font-medium">
              <span>Special Fare Discount</span>
              <span className="tabular-nums">− {formatINR(breakdown.specialFareDiscount)}</span>
            </div>
          )}

          {breakdown.promoDiscount > 0 && (
            <div className="flex justify-between text-[13px] text-success font-medium">
              <span>Promo Discount {promoCode ? `(${promoCode})` : ''}</span>
              <span className="tabular-nums">− {formatINR(breakdown.promoDiscount)}</span>
            </div>
          )}

          <div
            className={`pt-gutter-sm border-t border-light-outline-variant flex justify-between items-center ${
              highlightTotal ? 'bg-warning-soft/50 px-gutter-sm py-gutter-xs rounded mt-1' : ''
            }`}
          >
            <span className="font-headline text-base font-bold text-light-on-surface">Grand Total</span>
            <span className="font-headline text-lg font-bold text-light-on-surface tabular-nums">
              {formatINR(breakdown.grandTotal)}
            </span>
          </div>
        </div>
      </div>

      {children}

      {ctaLabel && onCtaClick && (
        <button
          type="button"
          onClick={onCtaClick}
          className="w-full py-gutter-md rounded-full bg-brand-orange text-light-on-primary text-center font-headline text-[15px] font-bold hover:bg-brand-orange-hover transition-colors shadow-md"
        >
          {ctaLabel}
        </button>
      )}
    </aside>
  );
}
