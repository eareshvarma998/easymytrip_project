import { SlidersHorizontal } from 'lucide-react';
import { AddonPreferenceMode, BookingState, SearchState } from '../types';

interface TravellerSummaryCardProps {
  search: SearchState;
  booking: BookingState;
  onEdit: () => void;
}

export function TravellerSummaryCard({ search, booking, onEdit }: TravellerSummaryCardProps) {
  const firstTrav = booking.travellers[0];
  const fullName = firstTrav
    ? `${firstTrav.title} ${firstTrav.firstName} ${firstTrav.lastName}`.trim()
    : 'Mr Aarav Sharma';

  return (
    <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden">
      <header className="px-gutter-xl py-gutter-sm bg-light-primary-container border-b border-light-outline-variant flex items-center justify-between">
        <h2 className="font-headline text-[15px] font-bold text-light-on-surface">Traveller Details</h2>
        <button
          type="button"
          onClick={onEdit}
          className="px-gutter-md py-1 rounded bg-brand-blue text-white text-xs font-semibold hover:bg-brand-blue-deep transition-colors"
        >
          Edit
        </button>
      </header>
      <div className="px-gutter-xl py-gutter-md grid grid-cols-2 sm:grid-cols-5 gap-gutter-md text-xs">
        <div className="min-w-0">
          <p className="text-light-on-surface-variant">Email</p>
          <p className="font-semibold text-light-on-surface truncate mt-0.5">{booking.contactEmail}</p>
        </div>
        <div>
          <p className="text-light-on-surface-variant">Contact No.</p>
          <p className="font-semibold text-light-on-surface tabular-nums mt-0.5">{booking.contactPhone}</p>
        </div>
        <div>
          <p className="text-light-on-surface-variant">Adult ({search.adults})</p>
          <p className="font-semibold text-light-on-surface mt-0.5 truncate">{fullName}</p>
        </div>
        <div>
          <p className="text-light-on-surface-variant">Child ({search.children})</p>
          {search.children > 0 && (
            <p className="font-semibold text-light-on-surface mt-0.5">Added</p>
          )}
        </div>
        <div>
          <p className="text-light-on-surface-variant">Infant ({search.infants})</p>
          {search.infants > 0 && (
            <p className="font-semibold text-light-on-surface mt-0.5">Added</p>
          )}
        </div>
      </div>
    </section>
  );
}

interface AddonPreferenceBarProps {
  mode: AddonPreferenceMode;
  onChangeMode: (mode: AddonPreferenceMode) => void;
}

export function AddonPreferenceBar({ mode, onChangeMode }: AddonPreferenceBarProps) {
  const options: { id: AddonPreferenceMode; label: string }[] = [
    { id: 'step', label: 'One at a time with easy Skip' },
    { id: 'list', label: 'Single optional list with prices' },
    { id: 'ask', label: 'Only when I ask' },
  ];

  return (
    <section className="bg-light-surface rounded-md border border-brand-blue/40 p-gutter-md flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-sm shrink-0">
        <SlidersHorizontal className="w-4 h-4 text-light-primary" aria-hidden="true" />
        <span className="text-xs font-semibold text-light-on-surface">Add-on preference:</span>
      </div>
      <div className="flex flex-wrap items-center gap-1 bg-light-surface-container p-1 rounded">
        {options.map((opt) => {
          const active = mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeMode(opt.id)}
              className={`px-gutter-md py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-light-surface text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
