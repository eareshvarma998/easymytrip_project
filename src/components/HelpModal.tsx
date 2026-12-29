import { useState, useRef, useEffect } from 'react';
import { LifeBuoy, PhoneCall, Send, X } from 'lucide-react';
import { AppScreen } from '../types';

interface HelpModalProps {
  open: boolean;
  initialTab: 'tips' | 'chat' | 'phone';
  screen: AppScreen;
  onClose: () => void;
}

interface ChatMessage {
  id: number;
  sender: 'eva' | 'user';
  text: string;
}

const CONTEXT_TIPS: Record<AppScreen, { title: string; body: string }[]> = {
  search: [
    {
      title: 'What are Special Fares?',
      body: 'Discounted fares for Defence Forces, Students, Senior Citizens, or Doctors & Nurses. Valid ID is required at airport check-in.',
    },
    {
      title: 'Best price tip',
      body: 'Use code EMTFIRST on your first booking for flat 12% OFF, or BOOKNOW for ₹220 instant discount.',
    },
  ],
  results: [
    {
      title: 'What is Lock Price ₹312?',
      body: 'Freezes your ₹6,228 fare for 24 hours so you can finalize travel plans without worrying about price hikes.',
    },
    {
      title: 'Using EVA AI Filter',
      body: 'Type natural preferences like "IndiGo before 12 pm", "nonstop", or "Air India" to filter results instantly.',
    },
  ],
  review: [
    {
      title: 'Cancellation & Date Change',
      body: 'EaseFly protects you with both Free Cancellation and Free Date Change up to 24 hours before departure.',
    },
    {
      title: 'ACKO Travel Insurance',
      body: 'Covers trip delay, baggage loss, and emergency medical expenses at ₹249 per traveller.',
    },
  ],
  seats: [
    {
      title: 'No seat is pre-selected',
      body: 'Seat selection is completely optional. Click "Skip Seat → Meal" anytime or switch your Add-on preference bar.',
    },
  ],
  meals: [
    {
      title: 'Pre-booking meals',
      body: 'Meals are optional and can be added with + / - steppers. FlexiPlus fares already include a complimentary meal.',
    },
  ],
  payment: [
    {
      title: 'Demo Checkout Notice',
      body: 'This is an interactive booking prototype. No real payment is charged — click "Simulate Demo Payment" to receive a booking reference.',
    },
  ],
};

function generateEvaReply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes('bag') || q.includes('luggage') || q.includes('kg')) {
    return 'On Delhi–Mumbai flights, Saver includes 7 kg cabin + 15 kg check-in baggage. You can pre-book extra 5–15 kg during Seat/Meal selection.';
  }
  if (q.includes('promo') || q.includes('code') || q.includes('coupon') || q.includes('discount') || q.includes('offer')) {
    return 'Try BOOKNOW (₹220 OFF), EMTUPI (₹350 OFF), EMTFIRST (12% OFF up to ₹1,200), or EMTSECURE (₹550 OFF).';
  }
  if (q.includes('cancel') || q.includes('refund')) {
    return 'Saver cancellation starts at ₹4,299, FlexiPlus at ₹2,499, and EMTExclusive includes Free Cancellation for Any Reason (100% refund*).';
  }
  if (q.includes('lock')) {
    return 'Lock Price holds your selected fare for 24 hours for a small fee (₹312 on Saver flights) so prices cannot rise while you decide.';
  }
  if (q.includes('seat') || q.includes('legroom')) {
    return 'No seat is pre-selected! Standard seats are ₹0–₹200, Extra Legroom row 3 seats are ₹550–₹650, and select middle seats like 5B are Free.';
  }
  if (q.includes('meal') || q.includes('food') || q.includes('veg') || q.includes('jain')) {
    return 'Pre-bookable meals start at ₹400 (Vegan, Veg Biryani, Paneer Tikka Sandwich, Jain meal). Chicken Junglee is ₹500.';
  }
  return 'Thanks for asking! All fares on this route include 7 kg cabin + 15 kg check-in baggage. You can also apply EMTUPI for ₹350 OFF at Review.';
}

export function HelpModal({ open, initialTab, screen, onClose }: HelpModalProps) {
  const [tab, setTab] = useState<'tips' | 'chat' | 'phone'>(initialTab);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'eva',
      text: "Hi! I'm EVA, your EaseMyTrip assistant. Ask me about baggage, fares, cancellation, or promo codes.",
    },
  ]);
  const [draft, setDraft] = useState('');
  const [callbackRequested, setCallbackRequested] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, tab]);

  if (!open) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = draft.trim();
    if (!txt) return;
    const reply = generateEvaReply(txt);
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'user', text: txt },
      { id: Date.now() + 1, sender: 'eva', text: reply },
    ]);
    setDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-md bg-light-surface shadow-2xl border border-light-outline-variant overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-gutter-xl py-gutter-lg bg-light-primary text-light-on-primary flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <LifeBuoy className="w-5 h-5" aria-hidden="true" />
            <h2 id="help-modal-title" className="font-headline text-base font-bold">
              Need help?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help panel"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-gutter-lg">
          {/* 3-mode selector */}
          <div className="grid grid-cols-3 gap-gutter-xs bg-light-surface-container p-gutter-xs rounded mb-gutter-lg">
            {(
              [
                { id: 'tips', label: 'On-screen tips' },
                { id: 'chat', label: 'Chat' },
                { id: 'phone', label: 'Phone call' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-gutter-sm py-gutter-xs rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-light-surface text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'tips' && (
            <div className="flex flex-col gap-gutter-md">
              <div className="p-gutter-md rounded bg-light-primary-container border border-brand-blue/25">
                <p className="text-xs font-semibold text-light-primary mb-1">On-screen explanation (Default)</p>
                <p className="text-xs text-light-on-surface-variant leading-relaxed">
                  Short &quot;What is this?&quot; tips appear beside fare terms, cancellation rules, and add-ons
                  throughout your booking.
                </p>
              </div>
              {CONTEXT_TIPS[screen].map((tip) => (
                <div key={tip.title} className="p-gutter-md rounded border border-light-outline-variant">
                  <p className="text-xs font-semibold text-light-on-surface">{tip.title}</p>
                  <p className="text-xs text-light-on-surface-variant mt-1 leading-relaxed">{tip.body}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'chat' && (
            <div className="flex flex-col gap-gutter-md">
              <div className="h-56 overflow-y-auto p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-sm">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] p-gutter-sm rounded text-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'self-end bg-light-primary text-light-on-primary'
                        : 'self-start bg-light-surface border border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <form onSubmit={handleSend} className="flex gap-gutter-xs">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask about baggage, promos, cancellation..."
                  className="flex-1 rounded border border-light-outline-variant px-gutter-md py-gutter-sm text-xs focus:outline-none focus:border-brand-blue"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-gutter-md py-gutter-sm rounded bg-brand-orange text-light-on-primary text-xs font-semibold hover:bg-brand-orange-hover transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}

          {tab === 'phone' && (
            <div className="flex flex-col gap-gutter-md">
              <div className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                <div className="flex items-center gap-2 text-xs font-semibold text-light-on-surface">
                  <PhoneCall className="w-4 h-4 text-light-primary" />
                  <span>24×7 Flight Support Helpline</span>
                </div>
                <p className="font-mono text-lg font-semibold text-light-primary mt-2">1800-103-6787</p>
                <p className="text-xs text-light-on-surface-variant mt-1">
                  Demo support line · Average wait time: under 2 minutes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCallbackRequested(true)}
                className={`w-full py-gutter-sm rounded-full text-xs font-semibold transition-colors ${
                  callbackRequested
                    ? 'bg-success text-white'
                    : 'bg-brand-orange text-light-on-primary hover:bg-brand-orange-hover'
                }`}
              >
                {callbackRequested
                  ? 'Callback requested · Agent will reach out shortly'
                  : 'Request Instant Callback'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
