import { useState } from 'react';
import { LogOut, User, Wallet, X } from 'lucide-react';
import { SavedBooking, UserAccount } from '../types';
import { formatINR } from '../data/flights';

interface LoginModalProps {
  open: boolean;
  user: UserAccount;
  savedBookings: SavedBooking[];
  onClose: () => void;
  onLogin: (account: UserAccount) => void;
  onLogout: () => void;
}

export function LoginModal({ open, user, savedBookings, onClose, onLogin, onLogout }: LoginModalProps) {
  const [name, setName] = useState(user.name || 'Aarav Sharma');
  const [email, setEmail] = useState(user.email || 'aarav.sharma@demo.in');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({
      loggedIn: true,
      name: name.trim() || 'Aarav Sharma',
      email: email.trim() || 'aarav.sharma@demo.in',
      walletBalance: 1250,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-md bg-light-surface shadow-2xl border border-light-outline-variant overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-gutter-xl py-gutter-lg bg-light-primary text-light-on-primary flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <User className="w-5 h-5" aria-hidden="true" />
            <h2 id="login-modal-title" className="font-headline text-base font-bold">
              {user.loggedIn ? 'Your Account' : 'Login or Signup'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-gutter-xl flex flex-col gap-gutter-lg">
          {user.loggedIn ? (
            <>
              <div className="flex items-center justify-between p-gutter-md rounded-md bg-light-primary-container border border-brand-blue/25">
                <div>
                  <p className="font-semibold text-sm text-light-on-surface">{user.name}</p>
                  <p className="text-xs text-light-on-surface-variant">{user.email}</p>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-1 text-xs text-light-primary font-semibold">
                    <Wallet className="w-3.5 h-3.5" />
                    <span>Wallet</span>
                  </div>
                  <p className="font-headline text-sm font-bold text-light-on-surface tabular-nums">
                    {formatINR(user.walletBalance)}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-light-on-surface-variant uppercase mb-gutter-sm">
                  Recent Demo Bookings ({savedBookings.length})
                </h3>
                {savedBookings.length === 0 ? (
                  <p className="text-xs text-light-on-surface-variant py-gutter-md text-center border border-dashed border-light-outline-variant rounded">
                    Complete a booking to view your e-ticket summary here.
                  </p>
                ) : (
                  <div className="flex flex-col gap-gutter-sm max-h-52 overflow-y-auto">
                    {savedBookings.map((b) => (
                      <div
                        key={b.reference}
                        className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low text-xs"
                      >
                        <div className="flex items-center justify-between font-semibold text-light-on-surface">
                          <span>
                            {b.fromCode} → {b.toCode} · {b.flightNumber}
                          </span>
                          <span className="tabular-nums text-light-primary">{formatINR(b.grandTotal)}</span>
                        </div>
                        <p className="text-light-on-surface-variant mt-1">
                          {b.reference} · {b.date} · {b.fareName}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-2 py-gutter-sm rounded-full border border-light-outline-variant text-xs font-semibold text-light-on-surface hover:bg-light-surface-container"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <p className="text-xs text-light-on-surface-variant leading-relaxed">
                Demo sign-in unlocks your ₹1,250 wallet credit and stores your confirmed demo bookings locally in this
                browser.
              </p>
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-sm font-normal focus:outline-none focus:border-brand-blue"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface">
                <span>Email Address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-sm font-normal focus:outline-none focus:border-brand-blue"
                />
              </label>
              <button
                type="submit"
                className="w-full py-gutter-sm rounded-full bg-brand-orange text-light-on-primary text-sm font-semibold hover:bg-brand-orange-hover transition-colors"
              >
                Continue as Demo Traveller
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
