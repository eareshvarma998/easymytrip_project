/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Header } from './components/Header';
import { HelpModal } from './components/HelpModal';
import { LoginModal } from './components/LoginModal';
import { SearchHomeScreen } from './components/SearchHomeScreen';
import { FlightResultsScreen } from './components/FlightResultsScreen';
import { FareOptionsModal } from './components/FareOptionsModal';
import { FlightReviewScreen } from './components/FlightReviewScreen';
import { SeatSelectionScreen } from './components/SeatSelectionScreen';
import { MealSelectionScreen } from './components/MealSelectionScreen';
import { PaymentScreen } from './components/PaymentScreen';
import { formatDateShort, getFlightById } from './data/flights';
import {
  AppScreen,
  BookingState,
  CabinClass,
  FareOption,
  Flight,
  SavedBooking,
  SearchState,
  Traveller,
  UserAccount,
} from './types';
import { computePriceBreakdown } from './utils/pricing';

const INITIAL_SEARCH: SearchState = {
  tripType: 'One Way',
  fromCode: 'DEL',
  toCode: 'BOM',
  departureDate: '2027-01-14',
  returnDate: '2027-01-18',
  adults: 1,
  children: 0,
  infants: 0,
  cabinClass: 'Economy',
  specialFare: null,
};

function buildTravellers(search: SearchState, existing: Traveller[]): Traveller[] {
  const list: Traveller[] = [];
  for (let i = 0; i < search.adults; i++) {
    list.push(
      existing[i] && existing[i].type === 'Adult'
        ? existing[i]
        : {
            id: `adult-${i + 1}`,
            type: 'Adult',
            title: 'Mr',
            firstName: i === 0 ? 'Aarav' : '',
            lastName: i === 0 ? 'Sharma' : '',
          },
    );
  }
  for (let i = 0; i < search.children; i++) {
    list.push({
      id: `child-${i + 1}`,
      type: 'Child',
      title: 'Master',
      firstName: '',
      lastName: '',
    });
  }
  for (let i = 0; i < search.infants; i++) {
    list.push({
      id: `infant-${i + 1}`,
      type: 'Infant',
      title: 'Master',
      firstName: '',
      lastName: '',
    });
  }
  return list;
}

const INITIAL_BOOKING: BookingState = {
  selectedFlightId: '6e-6787',
  selectedFareId: 'saver',
  selectedFareName: 'Saver',
  selectedFareFamily: 'economy',
  cfarAdded: false,
  protectionPlanId: 'none',
  donationAmount: 0,
  insuranceSelected: false,
  baggageProtectionAdded: false,
  promoCode: null,
  travellers: [
    {
      id: 'adult-1',
      type: 'Adult',
      title: 'Mr',
      firstName: 'Aarav',
      lastName: 'Sharma',
    },
  ],
  contactEmail: 'aarav.sharma@demo.in',
  contactPhone: '9876543210',
  addonMode: 'step',
  selectedSeatsByLeg: {},
  mealQuantities: {},
  extraBaggageIds: [],
  popularAddonIds: [],
  listAddonIds: [],
  lockedFlightIds: [],
  paymentMethod: 'upi',
  paymentConfirmed: false,
  bookingReference: null,
};

const STORAGE_KEY = 'emt_saved_bookings_v1';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('search');
  const [search, setSearch] = useState<SearchState>(INITIAL_SEARCH);
  const [booking, setBooking] = useState<BookingState>(INITIAL_BOOKING);
  const [fareModalFlight, setFareModalFlight] = useState<Flight | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpTab, setHelpTab] = useState<'tips' | 'chat' | 'phone'>('tips');
  const [loginOpen, setLoginOpen] = useState(false);
  const [user, setUser] = useState<UserAccount>({
    loggedIn: false,
    name: 'Aarav Sharma',
    email: 'aarav.sharma@demo.in',
    walletBalance: 1250,
  });
  const [savedBookings, setSavedBookings] = useState<SavedBooking[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedBooking[]) : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const breakdown = useMemo(
    () => computePriceBreakdown(search, booking),
    [search, booking],
  );

  const navigate = (next: AppScreen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasSelectedSeats = (seatsByLeg: BookingState['selectedSeatsByLeg']) =>
    Object.values(seatsByLeg).some((legMap) => Object.keys(legMap ?? {}).length > 0);

  const handleChangeSearch = (patch: Partial<SearchState>) => {
    const classChanged =
      patch.cabinClass !== undefined && patch.cabinClass !== search.cabinClass;

    if (classChanged && hasSelectedSeats(booking.selectedSeatsByLeg)) {
      setBooking((b) => ({
        ...b,
        selectedSeatsByLeg: {},
        travellers:
          patch.adults !== undefined ||
          patch.children !== undefined ||
          patch.infants !== undefined
            ? buildTravellers({ ...search, ...patch }, b.travellers)
            : b.travellers,
      }));
      showToast(
        `Class changed to ${patch.cabinClass}. Previously selected seats have been cleared.`,
      );
    } else if (
      patch.adults !== undefined ||
      patch.children !== undefined ||
      patch.infants !== undefined
    ) {
      setBooking((b) => {
        const nextTravellers = buildTravellers({ ...search, ...patch }, b.travellers);
        const validIds = new Set(
          nextTravellers.filter((t) => t.type !== 'Infant').map((t) => t.id),
        );
        const cleanedSeats: BookingState['selectedSeatsByLeg'] = {};
        Object.entries(b.selectedSeatsByLeg).forEach(([legKey, legMap]) => {
          const nextLeg: Record<string, string> = {};
          Object.entries(legMap ?? {}).forEach(([travId, code]) => {
            if (validIds.has(travId)) nextLeg[travId] = code;
          });
          if (Object.keys(nextLeg).length > 0) cleanedSeats[legKey] = nextLeg;
        });
        return {
          ...b,
          travellers: nextTravellers,
          selectedSeatsByLeg: cleanedSeats,
        };
      });
    }

    setSearch((prev) => ({ ...prev, ...patch }));
  };

  const handleChangeClass = (newClass: CabinClass) => {
    handleChangeSearch({ cabinClass: newClass });
  };

  const handleUpdateBooking = (patch: Partial<BookingState>) => {
    setBooking((prev) => ({ ...prev, ...patch }));
  };

  const handleSearch = (promoCode?: string) => {
    if (promoCode) {
      setBooking((prev) => ({ ...prev, promoCode }));
      showToast(`Offer code ${promoCode} will apply at checkout.`);
    }
    navigate('results');
  };

  const handleToggleLockPrice = (flightId: string) => {
    setBooking((prev) => {
      const exists = prev.lockedFlightIds.includes(flightId);
      const next = exists
        ? prev.lockedFlightIds.filter((id) => id !== flightId)
        : [...prev.lockedFlightIds, flightId];
      showToast(exists ? 'Fare lock released.' : 'Fare locked for 24 hours!');
      return { ...prev, lockedFlightIds: next };
    });
  };

  const handleSelectFare = (fare: FareOption, cfarAdded: boolean) => {
    if (!fareModalFlight) return;
    setBooking((prev) => ({
      ...prev,
      selectedFlightId: fareModalFlight.id,
      selectedFareId: fare.id,
      selectedFareName: fare.name,
      selectedFareFamily: fare.family,
      cfarAdded,
      paymentConfirmed: false,
      bookingReference: null,
    }));
    setFareModalFlight(null);
    navigate('review');
  };

  const handleCopyPromo = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setBooking((prev) => ({ ...prev, promoCode: code }));
    showToast(`Promo code ${code} copied & ready for review.`);
  };

  const handleConfirmPayment = (methodLabel: string) => {
    const ref = `EMT-DEMO-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const flight = getFlightById(booking.selectedFlightId);
    const firstTrav = booking.travellers[0];
    const travellerName = firstTrav
      ? `${firstTrav.title} ${firstTrav.firstName} ${firstTrav.lastName}`.trim()
      : 'Mr Aarav Sharma';

    const record: SavedBooking = {
      reference: ref,
      bookedAt: new Date().toISOString(),
      fromCode: search.fromCode,
      toCode: search.toCode,
      date: formatDateShort(search.departureDate),
      airline: flight.airline,
      flightNumber: flight.flightNumber,
      depTime: flight.depTime,
      arrTime: flight.arrTime,
      fareName: booking.selectedFareName,
      travellerName,
      grandTotal: breakdown.grandTotal,
      paymentMethod: methodLabel,
    };

    const nextSaved = [record, ...savedBookings].slice(0, 10);
    setSavedBookings(nextSaved);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSaved));
    } catch {
      // ignore quota errors
    }

    setBooking((prev) => ({
      ...prev,
      paymentConfirmed: true,
      bookingReference: ref,
    }));
    showToast(`Booking confirmed! Reference ${ref}`);
  };

  const handleBookAnother = () => {
    setBooking({
      ...INITIAL_BOOKING,
      travellers: buildTravellers(search, booking.travellers),
    });
    navigate('search');
  };

  const openHelp = (tab: 'tips' | 'chat' | 'phone' = 'tips') => {
    setHelpTab(tab);
    setHelpOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-surface">
      <Header
        screen={screen}
        onNavigate={navigate}
        onOpenHelp={openHelp}
        onOpenLogin={() => setLoginOpen(true)}
        onVerticalClick={(label) => showToast(`${label} booking is coming soon in this flight prototype.`)}
        user={user}
        savedCount={savedBookings.length}
      />

      {screen === 'search' && (
        <SearchHomeScreen
          search={search}
          onChangeSearch={handleChangeSearch}
          onSearch={handleSearch}
          onOpenEvaChat={() => openHelp('chat')}
        />
      )}

      {screen === 'results' && (
        <FlightResultsScreen
          search={search}
          lockedFlightIds={booking.lockedFlightIds}
          onChangeSearch={handleChangeSearch}
          onModifySearch={() => navigate('search')}
          onToggleLockPrice={handleToggleLockPrice}
          onSelectFlight={(flight) => setFareModalFlight(flight)}
          onCopyPromo={handleCopyPromo}
        />
      )}

      {screen === 'review' && (
        <FlightReviewScreen
          search={search}
          booking={booking}
          breakdown={breakdown}
          onUpdateBooking={handleUpdateBooking}
          onContinue={() => navigate('seats')}
          onShowToast={showToast}
        />
      )}

      {screen === 'seats' && (
        <SeatSelectionScreen
          search={search}
          booking={booking}
          breakdown={breakdown}
          onUpdateBooking={handleUpdateBooking}
          onChangeClass={handleChangeClass}
          onEditTravellers={() => navigate('review')}
          onGoToMeals={() => navigate('meals')}
          onSkipToPayment={() => navigate('payment')}
        />
      )}

      {screen === 'meals' && (
        <MealSelectionScreen
          search={search}
          booking={booking}
          breakdown={breakdown}
          onUpdateBooking={handleUpdateBooking}
          onEditTravellers={() => navigate('review')}
          onGoToSeats={() => navigate('seats')}
          onContinueToPayment={() => navigate('payment')}
        />
      )}

      {screen === 'payment' && (
        <PaymentScreen
          search={search}
          booking={booking}
          breakdown={breakdown}
          user={user}
          onUpdateBooking={handleUpdateBooking}
          onViewReview={() => navigate('review')}
          onOpenLogin={() => setLoginOpen(true)}
          onConfirmPayment={handleConfirmPayment}
          onBookAnother={handleBookAnother}
        />
      )}

      {/* Screen 3: Fare Options Popup Overlay */}
      {fareModalFlight && (
        <FareOptionsModal
          open={true}
          flight={fareModalFlight}
          search={search}
          onClose={() => setFareModalFlight(null)}
          onOpenHelp={() => openHelp('tips')}
          onSelectFare={handleSelectFare}
        />
      )}

      {/* Shared Need Help Modal */}
      <HelpModal
        open={helpOpen}
        initialTab={helpTab}
        screen={screen}
        onClose={() => setHelpOpen(false)}
      />

      {/* Shared Login / Account Modal */}
      <LoginModal
        open={loginOpen}
        user={user}
        savedBookings={savedBookings}
        onClose={() => setLoginOpen(false)}
        onLogin={(account) => {
          setUser(account);
          showToast(`Welcome back, ${account.name}!`);
        }}
        onLogout={() => {
          setUser((prev) => ({ ...prev, loggedIn: false }));
          showToast('Signed out.');
        }}
      />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-gutter-lg py-gutter-sm rounded-full bg-light-on-surface text-white text-xs font-semibold shadow-xl flex items-center gap-2 whitespace-nowrap"
        >
          <CheckCircle2 className="w-4 h-4 text-success-soft" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
