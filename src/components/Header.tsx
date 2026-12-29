import {
  BadgeCheck,
  Building2,
  Bus,
  Car,
  ChevronDown,
  Headphones,
  LifeBuoy,
  Palmtree,
  PiggyBank,
  Plane,
  PlaneTakeoff,
  TrainFront,
  User,
  Compass,
  Award,
} from 'lucide-react';
import { AppScreen, UserAccount } from '../types';

interface HeaderProps {
  screen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onOpenHelp: (tab?: 'tips' | 'chat' | 'phone') => void;
  onOpenLogin: () => void;
  onVerticalClick: (label: string) => void;
  user: UserAccount;
  savedCount: number;
}

const TRAVEL_VERTICALS = [
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'hotels', label: 'Hotels', icon: Building2 },
  { id: 'trains', label: 'Trains', icon: TrainFront },
  { id: 'bus', label: 'Bus', icon: Bus },
  { id: 'holidays', label: 'Holidays', icon: Palmtree },
  { id: 'cabs', label: 'Cabs', icon: Car },
  { id: 'activities', label: 'Activities', icon: Compass },
  { id: 'visa', label: 'Visa', icon: BadgeCheck },
  { id: 'charters', label: 'Charters', icon: Award },
  { id: 'resave', label: 'Resave', icon: PiggyBank },
];

const BOOKING_STEPS: { id: AppScreen; label: string }[] = [
  { id: 'review', label: '1. Review & Travellers' },
  { id: 'seats', label: '2. Seat Selection' },
  { id: 'meals', label: '3. Meal Selection' },
  { id: 'payment', label: '4. Payment' },
];

export function Header({
  screen,
  onNavigate,
  onOpenHelp,
  onOpenLogin,
  onVerticalClick,
  user,
  savedCount,
}: HeaderProps) {
  const isCheckoutFlow = screen === 'review' || screen === 'seats' || screen === 'meals' || screen === 'payment';

  return (
    <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1360px] mx-auto px-gutter-lg sm:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md lg:gap-gutter-lg">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('search')}
          className="flex items-center gap-gutter-sm shrink-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
        >
          <div className="w-9 h-9 rounded-md bg-brand-blue flex items-center justify-center text-light-on-primary">
            <PlaneTakeoff className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-base font-bold text-light-primary leading-none whitespace-nowrap">
              EaseMyTrip<span className="text-brand-orange">.com</span>
            </span>
            <span className="font-body text-xs text-light-on-surface-variant leading-tight whitespace-nowrap">
              Bharat ka Travel App
            </span>
          </div>
        </button>

        {/* Center Navigation: Travel Verticals OR Booking Progress */}
        {isCheckoutFlow ? (
          <nav aria-label="Booking progress" className="hidden md:flex items-center gap-gutter-md text-xs lg:text-sm font-semibold">
            {BOOKING_STEPS.map((step, idx) => {
              const isActive = screen === step.id;
              return (
                <div key={step.id} className="flex items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => onNavigate(step.id)}
                    className={`whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'text-light-primary underline underline-offset-4 decoration-2 decoration-brand-blue'
                        : 'text-light-on-surface-variant hover:text-light-primary'
                    }`}
                  >
                    {step.label}
                  </button>
                  {idx < BOOKING_STEPS.length - 1 && (
                    <span className="text-light-outline" aria-hidden="true">
                      →
                    </span>
                  )}
                </div>
              );
            })}
          </nav>
        ) : (
          <nav aria-label="Travel services" className="hidden xl:flex items-center gap-gutter-xs">
            {(screen === 'results' ? TRAVEL_VERTICALS.slice(0, 8) : TRAVEL_VERTICALS).map((item) => {
              const Icon = item.icon;
              const active = item.id === 'flights';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => (active ? onNavigate('search') : onVerticalClick(item.label))}
                  className={`flex flex-col items-center px-gutter-sm py-gutter-xs rounded transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-light-primary-container text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span className="text-[11px] font-semibold leading-tight mt-0.5">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Right Utility Actions */}
        <div className="flex items-center gap-gutter-sm sm:gap-gutter-md shrink-0">
          <button
            type="button"
            onClick={() => onOpenHelp('tips')}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-brand-blue bg-light-primary-container text-light-primary text-xs font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
          >
            <LifeBuoy className="w-4 h-4" aria-hidden="true" />
            <span>Need help?</span>
          </button>

          {!isCheckoutFlow && (
            <button
              type="button"
              onClick={() => onOpenHelp('phone')}
              className="hidden lg:flex items-center gap-gutter-xs text-xs text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap shrink-0"
            >
              <Headphones className="w-4 h-4" aria-hidden="true" />
              <span>Customer Service</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex items-center gap-1.5 px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-brand-blue-deep transition-colors whitespace-nowrap shrink-0"
          >
            {user.loggedIn ? (
              <>
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{user.name.split(' ')[0]}</span>
                {savedCount > 0 && <span className="opacity-80">· {savedCount}</span>}
              </>
            ) : (
              <span>Login or Signup</span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile booking progress strip */}
      {isCheckoutFlow && (
        <div className="md:hidden overflow-x-auto border-t border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-xs flex items-center gap-gutter-md text-xs font-semibold">
          {BOOKING_STEPS.map((step, idx) => (
            <div key={step.id} className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => onNavigate(step.id)}
                className={`whitespace-nowrap ${
                  screen === step.id ? 'text-light-primary' : 'text-light-on-surface-variant'
                }`}
              >
                {step.label}
              </button>
              {idx < BOOKING_STEPS.length - 1 && <span className="text-light-outline">→</span>}
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
