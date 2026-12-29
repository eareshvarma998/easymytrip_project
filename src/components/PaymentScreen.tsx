import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Landmark,
  QrCode,
  Wallet,
} from 'lucide-react';
import {
  formatDateShort,
  formatINR,
  getAirport,
  getFlightById,
} from '../data/flights';
import { BookingState, SearchState, UserAccount } from '../types';
import { PriceBreakdown } from '../utils/pricing';
import { PriceSummarySidebar } from './PriceSummarySidebar';

interface PaymentScreenProps {
  search: SearchState;
  booking: BookingState;
  breakdown: PriceBreakdown;
  user: UserAccount;
  onUpdateBooking: (patch: Partial<BookingState>) => void;
  onViewReview: () => void;
  onOpenLogin: () => void;
  onConfirmPayment: (methodLabel: string) => void;
  onBookAnother: () => void;
}

const PAYMENT_TABS: {
  id: BookingState['paymentMethod'];
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'upi',
    title: 'UPI',
    subtitle: 'Make Online Payments Directly from Bank',
    icon: QrCode,
  },
  {
    id: 'card',
    title: 'Credit/Debit/ATM Cards',
    subtitle: 'Use VISA, Mastercard, American Express etc.',
    icon: CreditCard,
  },
  {
    id: 'wallets',
    title: 'Wallets',
    subtitle: 'Choose Mobikwik, Payzapp, PhonePe or Amazon',
    icon: Wallet,
  },
  {
    id: 'netbanking',
    title: 'Net Banking',
    subtitle: 'All Major banks are supported',
    icon: Landmark,
  },
];

export function PaymentScreen({
  search,
  booking,
  breakdown,
  user,
  onUpdateBooking,
  onViewReview,
  onOpenLogin,
  onConfirmPayment,
  onBookAnother,
}: PaymentScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState(579); // 09:39
  const [qrGenerated, setQrGenerated] = useState(true);
  const [upiId, setUpiId] = useState('aarav.sharma@okhdfcbank');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8910');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('482');
  const [cardName, setCardName] = useState('Aarav Sharma');
  const [selectedWallet, setSelectedWallet] = useState('PhonePe');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  useEffect(() => {
    if (booking.paymentConfirmed) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [booking.paymentConfirmed]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const flight = getFlightById(booking.selectedFlightId);
  const fromAirport = getAirport(search.fromCode);
  const toAirport = getAirport(search.toCode);
  const firstTrav = booking.travellers[0];
  const fullName = firstTrav
    ? `${firstTrav.title} ${firstTrav.firstName} ${firstTrav.lastName}`.trim()
    : 'Mr Aarav Sharma';

  const handlePay = () => {
    const label =
      booking.paymentMethod === 'upi'
        ? 'UPI'
        : booking.paymentMethod === 'card'
          ? 'Card'
          : booking.paymentMethod === 'wallets'
            ? `${selectedWallet} Wallet`
            : `${selectedBank} Net Banking`;
    onConfirmPayment(label);
  };

  return (
    <main className="max-w-[1240px] mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start pb-20">
      {/* Left Column */}
      <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
        {/* Flight Detail Summary */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <header className="px-gutter-xl py-gutter-sm bg-light-primary-container border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-headline text-[15px] font-bold text-light-on-surface">Flight Detail</h1>
            <span className="text-xs text-light-on-surface-variant">
              24×7 customer support · Lowest fares guaranteed
            </span>
          </header>
          <div className="px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <div
                className={`w-10 h-10 rounded ${flight.airlineColor} flex items-center justify-center text-white font-headline text-xs font-bold shrink-0`}
              >
                {flight.airlineCode}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="px-gutter-sm py-0.5 rounded bg-light-on-surface text-light-surface text-[11px] font-semibold">
                    DEPARTURE
                  </span>
                  <span className="font-headline text-[15px] font-bold text-light-on-surface">
                    {fromAirport.city} → {toAirport.city}
                  </span>
                </div>
                <p className="text-xs text-light-on-surface-variant mt-0.5">
                  {formatDateShort(search.departureDate)} · {flight.airline} · {flight.depTime} -{' '}
                  {flight.arrTime} · {search.cabinClass} · {flight.stopLabel} · {flight.duration}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onViewReview}
              className="px-gutter-md py-1 rounded border border-light-outline-variant text-xs font-semibold text-light-on-surface hover:border-brand-blue"
            >
              View details
            </button>
          </div>
        </section>

        {/* Traveller Details Summary */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <header className="px-gutter-xl py-gutter-sm bg-light-primary-container border-b border-light-outline-variant">
            <h2 className="font-headline text-[15px] font-bold text-light-on-surface">Traveller Details</h2>
          </header>
          <div className="px-gutter-xl py-gutter-md grid grid-cols-2 sm:grid-cols-5 gap-gutter-md text-xs">
            <div className="min-w-0">
              <p className="text-light-on-surface-variant">E-mail</p>
              <p className="font-semibold text-light-on-surface truncate mt-0.5">{booking.contactEmail}</p>
            </div>
            <div>
              <p className="text-light-on-surface-variant">Contact No.</p>
              <p className="font-semibold text-light-on-surface tabular-nums mt-0.5">
                +91 {booking.contactPhone}
              </p>
            </div>
            <div>
              <p className="text-light-on-surface-variant">Adult ({search.adults})</p>
              <p className="font-semibold text-light-on-surface mt-0.5 truncate">{fullName}</p>
            </div>
            <div>
              <p className="text-light-on-surface-variant">Child ({search.children})</p>
            </div>
            <div>
              <p className="text-light-on-surface-variant">Infant ({search.infants})</p>
            </div>
          </div>
        </section>

        {/* Wallet Banner */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <Wallet className="w-6 h-6 text-brand-orange shrink-0" aria-hidden="true" />
            {user.loggedIn ? (
              <p className="text-[13px] text-light-on-surface">
                Signed in as <strong>{user.name}</strong> · Wallet balance:{' '}
                <strong className="tabular-nums text-success">{formatINR(user.walletBalance)}</strong>
              </p>
            ) : (
              <p className="text-[13px] text-light-on-surface">
                You have to login to use your <strong>wallet amount</strong>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="px-gutter-xl py-1.5 rounded-full bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-brand-blue-deep transition-colors"
          >
            {user.loggedIn ? 'VIEW ACCOUNT' : 'LOG IN'}
          </button>
        </section>

        {/* Payment Mode Card */}
        <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
          <header className="px-gutter-xl py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-base font-bold text-light-on-surface">
              Payment Mode{' '}
              <span className="text-xs font-normal text-light-on-surface-variant ml-1">
                (Demo Prototype)
              </span>
            </h2>
            <div className="px-gutter-md py-1 rounded-full border border-light-error/30 bg-light-error-container text-light-on-error-container text-xs font-semibold tabular-nums inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                The session will expire in:{' '}
                <strong>
                  {mins}:{secs}s
                </strong>
              </span>
            </div>
          </header>

          {booking.paymentConfirmed ? (
            <div className="p-gutter-xl flex flex-col items-start gap-gutter-md bg-success-soft/40">
              <div className="flex items-center gap-gutter-sm text-success">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                <h3 className="font-headline text-lg font-bold">Demo Payment Confirmed!</h3>
              </div>
              <p className="text-sm text-light-on-surface">
                Booking reference:{' '}
                <strong className="font-mono text-light-primary">
                  {booking.bookingReference ?? 'EMT-DEMO-2026-9041'}
                </strong>
              </p>
              <div className="w-full p-gutter-md rounded-md bg-light-surface border border-success/30 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md text-xs">
                <div>
                  <p className="text-light-on-surface-variant">Route</p>
                  <p className="font-semibold text-light-on-surface mt-0.5">
                    {fromAirport.code} → {toAirport.code} ({flight.flightNumber})
                  </p>
                </div>
                <div>
                  <p className="text-light-on-surface-variant">Traveller &amp; Fare</p>
                  <p className="font-semibold text-light-on-surface mt-0.5">
                    {fullName} · {booking.selectedFareName}
                  </p>
                </div>
                <div>
                  <p className="text-light-on-surface-variant">Amount Paid (Demo)</p>
                  <p className="font-headline text-sm font-bold text-success tabular-nums mt-0.5">
                    {formatINR(breakdown.grandTotal)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-light-on-surface-variant">
                This confirmation has been saved to your browser&apos;s local booking history. No real charge was made.
              </p>
              <button
                type="button"
                onClick={onBookAnother}
                className="px-gutter-xl py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-xs font-semibold hover:bg-brand-orange-hover"
              >
                Book Another Flight
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Payment Method Tabs */}
              <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-light-outline-variant bg-light-surface-container-low flex flex-col">
                {PAYMENT_TABS.map((tab, idx) => {
                  const Icon = tab.icon;
                  const active = booking.paymentMethod === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onUpdateBooking({ paymentMethod: tab.id })}
                      className={`p-gutter-lg text-left flex items-start gap-gutter-md transition-colors ${
                        idx > 0 ? 'border-t border-light-outline-variant' : ''
                      } ${
                        active
                          ? 'bg-light-surface ring-1 ring-inset ring-brand-blue/20 text-light-primary'
                          : 'hover:bg-light-surface text-light-on-surface'
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 shrink-0 mt-0.5 ${
                          active ? 'text-light-primary' : 'text-light-on-surface-variant'
                        }`}
                      />
                      <div>
                        <p className={`text-xs font-semibold ${active ? 'text-light-primary' : 'text-light-on-surface'}`}>
                          {tab.title}
                        </p>
                        <p className="text-xs text-light-on-surface-variant mt-0.5 leading-snug">
                          {tab.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Payment Panel */}
              <div className="md:col-span-8 p-gutter-xl">
                {booking.paymentMethod === 'upi' && (
                  <div className="flex flex-col gap-gutter-lg">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-lg items-center">
                      {/* SVG Placeholder QR Code */}
                      <div className="sm:col-span-5 p-gutter-md rounded-md border border-light-outline-variant bg-light-surface flex flex-col items-center gap-gutter-sm">
                        <svg
                          viewBox="0 0 120 120"
                          className={`w-36 h-36 text-light-on-surface transition-opacity ${
                            qrGenerated ? 'opacity-100' : 'opacity-25'
                          }`}
                          aria-label="Demo UPI QR Code"
                        >
                          <rect width="120" height="120" fill="#FFFFFF" />
                          <rect x="8" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
                          <rect x="18" y="18" width="12" height="12" fill="currentColor" />
                          <rect x="80" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
                          <rect x="90" y="18" width="12" height="12" fill="currentColor" />
                          <rect x="8" y="80" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
                          <rect x="18" y="90" width="12" height="12" fill="currentColor" />
                          <rect x="48" y="12" width="8" height="8" fill="currentColor" />
                          <rect x="64" y="20" width="8" height="16" fill="currentColor" />
                          <rect x="48" y="48" width="24" height="24" fill="currentColor" />
                          <rect x="12" y="52" width="16" height="8" fill="currentColor" />
                          <rect x="84" y="52" width="24" height="8" fill="currentColor" />
                          <rect x="52" y="84" width="12" height="24" fill="currentColor" />
                          <rect x="76" y="88" width="16" height="16" fill="currentColor" />
                        </svg>
                        <button
                          type="button"
                          onClick={() => setQrGenerated(true)}
                          className="w-full py-1.5 rounded bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-brand-blue-deep transition-colors"
                        >
                          Generate QR Code
                        </button>
                      </div>

                      <div className="sm:col-span-7 flex flex-col gap-gutter-sm">
                        <h3 className="font-headline text-[15px] font-bold text-light-on-surface">
                          Pay Via QR Code
                        </h3>
                        <p className="text-xs font-semibold text-light-on-surface">
                          How to pay through QR works?
                        </p>
                        <ol className="flex flex-col gap-1.5 text-xs text-light-on-surface-variant">
                          <li>
                            <span className="inline-flex w-4 h-4 rounded-full bg-success text-white items-center justify-center mr-1.5 text-[10px] font-semibold">
                              1
                            </span>
                            Open UPI App in your phone
                          </li>
                          <li>
                            <span className="inline-flex w-4 h-4 rounded-full bg-success text-white items-center justify-center mr-1.5 text-[10px] font-semibold">
                              2
                            </span>
                            Scan this QR code in your UPI App
                          </li>
                          <li>
                            <span className="inline-flex w-4 h-4 rounded-full bg-success text-white items-center justify-center mr-1.5 text-[10px] font-semibold">
                              3
                            </span>
                            Proceed to payment &amp; enter UPI PIN
                          </li>
                        </ol>
                        <p className="text-xs font-semibold text-light-on-surface mt-1">
                          We accept all UPI apps (PhonePe, GPay, BHIM, Paytm)
                        </p>
                        <label className="mt-2 flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-light-on-surface-variant">
                            Or pay via UPI ID (Demo)
                          </span>
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            className="rounded border border-light-outline-variant px-gutter-md py-1.5 text-xs focus:outline-none focus:border-brand-blue"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                      <p className="font-headline text-lg font-bold text-light-on-surface tabular-nums">
                        Total Fare: <span>{formatINR(breakdown.grandTotal)}</span>
                      </p>
                      <button
                        type="button"
                        onClick={handlePay}
                        className="px-gutter-xl py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-xs font-semibold hover:bg-brand-orange-hover transition-colors"
                      >
                        Simulate Demo Payment
                      </button>
                    </div>
                    <p className="text-xs text-light-on-surface-variant">
                      By Continuing, you agree to the Rules, Privacy Policy, User Agreement and Terms &amp; Conditions of
                      EaseMyTrip.
                    </p>
                  </div>
                )}

                {booking.paymentMethod === 'card' && (
                  <div className="flex flex-col gap-gutter-md">
                    <h3 className="font-headline text-[15px] font-bold text-light-on-surface">
                      Demo Card Checkout
                    </h3>
                    <p className="text-xs text-light-on-surface-variant">
                      This is a UI prototype. No real card is charged.
                    </p>
                    <label className="flex flex-col gap-1 text-xs font-semibold">
                      <span>Card Number</span>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-xs font-mono"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-gutter-md">
                      <label className="flex flex-col gap-1 text-xs font-semibold">
                        <span>Expiry (MM/YY)</span>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-xs font-mono"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-xs font-semibold">
                        <span>CVV</span>
                        <input
                          type="text"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-xs font-mono"
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-1 text-xs font-semibold">
                      <span>Name on Card</span>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-xs"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handlePay}
                      className="self-start px-gutter-xl py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-xs font-semibold hover:bg-brand-orange-hover"
                    >
                      Pay {formatINR(breakdown.grandTotal)} (Demo)
                    </button>
                  </div>
                )}

                {booking.paymentMethod === 'wallets' && (
                  <div className="flex flex-col gap-gutter-md">
                    <h3 className="font-headline text-[15px] font-bold text-light-on-surface">
                      Select Demo Wallet
                    </h3>
                    <div className="grid grid-cols-2 gap-gutter-sm">
                      {['PhonePe', 'Amazon Pay', 'MobiKwik', 'PayZapp'].map((wallet) => (
                        <label
                          key={wallet}
                          className={`p-gutter-md rounded border flex items-center gap-2 text-xs font-semibold cursor-pointer ${
                            selectedWallet === wallet
                              ? 'border-brand-blue bg-light-primary-container/40 text-light-primary'
                              : 'border-light-outline-variant text-light-on-surface'
                          }`}
                        >
                          <input
                            type="radio"
                            name="wallet"
                            checked={selectedWallet === wallet}
                            onChange={() => setSelectedWallet(wallet)}
                            className="text-light-primary"
                          />
                          <span>{wallet}</span>
                        </label>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handlePay}
                      className="self-start px-gutter-xl py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-xs font-semibold hover:bg-brand-orange-hover"
                    >
                      Complete Demo Payment
                    </button>
                  </div>
                )}

                {booking.paymentMethod === 'netbanking' && (
                  <div className="flex flex-col gap-gutter-md">
                    <h3 className="font-headline text-[15px] font-bold text-light-on-surface">
                      Demo Net Banking Checkout
                    </h3>
                    <label className="flex flex-col gap-1 text-xs font-semibold">
                      <span>Choose Bank</span>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-xs bg-light-surface"
                      >
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>State Bank of India</option>
                        <option>Axis Bank</option>
                        <option>Kotak Mahindra Bank</option>
                      </select>
                    </label>
                    <p className="text-xs text-light-on-surface-variant">
                      This is a UI prototype. No real bank redirect is performed.
                    </p>
                    <button
                      type="button"
                      onClick={handlePay}
                      className="self-start px-gutter-xl py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-xs font-semibold hover:bg-brand-orange-hover"
                    >
                      Complete Demo Payment
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Right Sticky Sidebar */}
      <PriceSummarySidebar
        search={search}
        breakdown={breakdown}
        promoCode={booking.promoCode}
        highlightTotal
      />
    </main>
  );
}
