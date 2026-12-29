import {
  Airport,
  BaggageAddon,
  DateFareItem,
  FareOption,
  Flight,
  MealItem,
  PromoOffer,
  ProtectionPlan,
  SeatCell,
} from '../types';

export const AIRPORTS: Airport[] = [
  { code: 'DEL', city: 'Delhi', name: 'Indira Gandhi International Airport', terminal: 'Terminal 1' },
  { code: 'BOM', city: 'Mumbai', name: 'Chhatrapati Shivaji International Airport', terminal: 'Terminal 1' },
  { code: 'BLR', city: 'Bengaluru', name: 'Kempegowda International Airport', terminal: 'Terminal 1' },
  { code: 'HYD', city: 'Hyderabad', name: 'Rajiv Gandhi International Airport', terminal: 'Terminal 1' },
  { code: 'CCU', city: 'Kolkata', name: 'Netaji Subhas Chandra Bose International Airport', terminal: 'Terminal 2' },
  { code: 'MAA', city: 'Chennai', name: 'Chennai International Airport', terminal: 'Terminal 1' },
];

export function getAirport(code: string): Airport {
  return AIRPORTS.find((a) => a.code === code) ?? AIRPORTS[0];
}

export const SPECIAL_FARES = [
  { id: 'defence' as const, label: 'Defence Forces', subtitle: 'Up to ₹600 Off', discount: 600 },
  { id: 'students' as const, label: 'Students', subtitle: 'Extra baggage, discount', discount: 450 },
  { id: 'senior' as const, label: 'Senior Citizens', subtitle: 'Up to ₹600 Off', discount: 600 },
  { id: 'doctors' as const, label: 'Doctors Nurses', subtitle: 'Up to ₹600 Off', discount: 600 },
];

export const HOME_OFFERS = [
  {
    id: 'emtfirst',
    badge: 'New User Offer',
    rightLabel: '1st BOOKING',
    headline: 'Flat 12% OFF*',
    code: 'EMTFIRST',
    title: 'Register Now & Get Flat 12% OFF* on Your First Flight Booking with Us',
    validity: 'Valid till : 31st Dec 2026',
    gradient: 'from-light-primary to-brand-blue',
    icon: 'ticket' as const,
  },
  {
    id: 'airindia',
    badge: 'Air India Special',
    rightLabel: '',
    headline: 'Fly With The Best Discount on Air India Flights',
    code: '',
    title: 'Unlock Up to INR 7,500 OFF* on Flights from India to Selected International Destinations',
    validity: 'Valid Till: 31st Dec 2026',
    gradient: 'from-light-on-surface to-light-primary',
    icon: 'plane' as const,
  },
  {
    id: 'pricematch',
    badge: 'Price Match',
    rightLabel: '',
    headline: 'Book Flights At The Lowest Price Guaranteed*',
    code: '',
    title: 'Fly at the Lowest Fare or Get Double the Fare Difference',
    validity: '',
    gradient: 'from-brand-blue-deep to-light-primary',
    icon: 'verified' as const,
  },
];

export const BANK_PROMOS = [
  { code: 'AXISEMI', text: 'Get up to ₹5000 OFF via Axis bank Credit Card EMI.' },
  { code: 'ICICIAMZ', text: 'Get up to Rs.7500 OFF via ICICI Amazon Co-Branded Card.' },
  { code: 'ICICIEMI', text: 'Get up to ₹15000 OFF via ICICI Credit Card EMI.' },
];

export const PROMO_OFFERS: PromoOffer[] = [
  {
    code: 'BOOKNOW',
    title: 'BOOKNOW',
    description: 'Get Rs.220 OFF on your flight booking.',
    discountType: 'flat',
    value: 220,
  },
  {
    code: 'EMTUPI',
    title: 'EMTUPI',
    description: 'Get Rs.350 OFF on your flight booking.',
    discountType: 'flat',
    value: 350,
  },
  {
    code: 'EMTFIRST',
    title: 'EMTFIRST',
    description: 'Flat 12% OFF (up to ₹1,200) on first booking.',
    discountType: 'percent',
    value: 12,
    maxDiscount: 1200,
  },
  {
    code: 'EMTSECURE',
    title: 'EMTSECURE',
    description: 'Get extra Rs.550 instant discount on protected fares.',
    discountType: 'flat',
    value: 550,
  },
];

export const FLIGHTS: Flight[] = [
  {
    id: '6e-6787',
    airline: 'IndiGo',
    airlineCode: '6E',
    airlineColor: 'bg-light-primary',
    flightNumber: '6E-6787',
    depTime: '14:50',
    arrTime: '19:05',
    duration: '04h 15m',
    durationMinutes: 255,
    stops: 1,
    stopLabel: '1 Stop',
    layoverCode: 'AMD',
    layoverDuration: '1h 15m',
    basePrice: 6228,
    baseFareComponent: 4502,
    taxesComponent: 1726,
    lockPriceFee: 312,
    promoText: 'BOOKNOW: Get extra Rs.220 instant discount on this flight',
  },
  {
    id: '6e-2013',
    airline: 'IndiGo',
    airlineCode: '6E',
    airlineColor: 'bg-light-primary',
    flightNumber: '6E-2013',
    depTime: '21:55',
    arrTime: '02:15',
    duration: '04h 20m',
    durationMinutes: 260,
    stops: 1,
    stopLabel: '1 Stop',
    layoverCode: 'JAI',
    layoverDuration: '1h 20m',
    basePrice: 6228,
    baseFareComponent: 4502,
    taxesComponent: 1726,
    lockPriceFee: 312,
    promoText: 'BOOKNOW: Get extra Rs.220 instant discount on this flight',
    nextDay: true,
  },
  {
    id: '6e-5252',
    airline: 'IndiGo',
    airlineCode: '6E',
    airlineColor: 'bg-light-primary',
    flightNumber: '6E-5252',
    depTime: '05:30',
    arrTime: '10:05',
    duration: '04h 35m',
    durationMinutes: 275,
    stops: 1,
    stopLabel: '1 Stop',
    layoverCode: 'AMD',
    layoverDuration: '1h 35m',
    basePrice: 6228,
    baseFareComponent: 4502,
    taxesComponent: 1726,
    lockPriceFee: 312,
    promoText: 'BOOKNOW: Get extra Rs.220 instant discount on this flight',
  },
  {
    id: '6e-2142',
    airline: 'IndiGo',
    airlineCode: '6E',
    airlineColor: 'bg-light-primary',
    flightNumber: '6E-2142',
    depTime: '08:15',
    arrTime: '10:30',
    duration: '02h 15m',
    durationMinutes: 135,
    stops: 0,
    stopLabel: 'Non-stop',
    basePrice: 6500,
    baseFareComponent: 4720,
    taxesComponent: 1780,
    lockPriceFee: 325,
    promoText: 'BOOKNOW: Get extra Rs.220 instant discount on this flight',
  },
  {
    id: 'ai-805',
    airline: 'Air India',
    airlineCode: 'AI',
    airlineColor: 'bg-[#B91C1C]',
    flightNumber: 'AI-805',
    depTime: '10:30',
    arrTime: '12:30',
    duration: '02h 00m',
    durationMinutes: 120,
    stops: 0,
    stopLabel: 'Non-stop',
    basePrice: 7904,
    baseFareComponent: 5910,
    taxesComponent: 1994,
    lockPriceFee: 395,
    promoText: 'EMTUPI: Save Rs.350 extra via UPI payments on Air India',
  },
  {
    id: 'ai-678',
    airline: 'Air India',
    airlineCode: 'AI',
    airlineColor: 'bg-[#B91C1C]',
    flightNumber: 'AI-678',
    depTime: '18:40',
    arrTime: '20:55',
    duration: '02h 15m',
    durationMinutes: 135,
    stops: 0,
    stopLabel: 'Non-stop',
    basePrice: 8420,
    baseFareComponent: 6380,
    taxesComponent: 2040,
    lockPriceFee: 420,
    promoText: 'ICICIAMZ: Up to Rs.7,500 OFF with Amazon Pay ICICI card',
  },
  {
    id: 'qp-1124',
    airline: 'Akasa Air',
    airlineCode: 'QP',
    airlineColor: 'bg-brand-orange',
    flightNumber: 'QP-1124',
    depTime: '06:45',
    arrTime: '12:15',
    duration: '05h 30m',
    durationMinutes: 330,
    stops: 2,
    stopLabel: '2 Stops',
    layoverCode: 'JAI, STV',
    layoverDuration: '2h 10m',
    basePrice: 9150,
    baseFareComponent: 6990,
    taxesComponent: 2160,
    lockPriceFee: 455,
    promoText: 'BOOKNOW: Get extra Rs.220 instant discount on Akasa Air',
  },
];

export const DATE_FARE_STRIP: DateFareItem[] = [
  { date: '2027-01-10', label: 'Jan 10', dayName: 'Sun', priceDelta: 178 },
  { date: '2027-01-11', label: 'Jan 11', dayName: 'Mon', priceDelta: 0 },
  { date: '2027-01-12', label: 'Jan 12', dayName: 'Tue', priceDelta: -192 },
  { date: '2027-01-13', label: 'Jan 13', dayName: 'Wed', priceDelta: 0 },
  { date: '2027-01-14', label: 'Jan 14', dayName: 'Thu', priceDelta: 0 },
  { date: '2027-01-15', label: 'Jan 15', dayName: 'Fri', priceDelta: 178 },
  { date: '2027-01-16', label: 'Jan 16', dayName: 'Sat', priceDelta: 272 },
  { date: '2027-01-17', label: 'Jan 17', dayName: 'Sun', priceDelta: 178 },
  { date: '2027-01-18', label: 'Jan 18', dayName: 'Mon', priceDelta: 0 },
];

export const FARE_OPTIONS: FareOption[] = [
  {
    id: 'saver',
    family: 'economy',
    name: 'Saver',
    priceDelta: 0,
    promoText: 'BOOKNOW: Get extra Rs.220 instant...',
    cabinBaggage: '7 Kgs Cabin | 15 Kgs Check-in',
    checkinBaggage: '15 Kgs Check-in',
    cancellation: '₹ 4,299 Onwards',
    dateChange: '₹ 3,499 Onwards',
    meals: 'Paid Meal',
    mealsIncluded: false,
    seat: 'Paid Seat',
    seatIncluded: false,
  },
  {
    id: 'flexiplus',
    family: 'economy',
    name: 'FlexiPlus',
    priceDelta: 472,
    promoText: 'BOOKNOW: Get extra Rs.220 instant...',
    cabinBaggage: '7 Kgs Cabin | 15 Kgs Check-in',
    checkinBaggage: '15 Kgs Check-in',
    cancellation: '₹ 2,499 Onwards',
    dateChange: '₹ 299 Onwards',
    meals: 'Complimentary meal',
    mealsIncluded: true,
    seat: 'Complimentary standard seat',
    seatIncluded: true,
  },
  {
    id: 'emtexclusive',
    family: 'economy',
    name: 'EMTExclusive',
    priceDelta: 1059,
    promoText: 'EMTSECURE: Get extra Rs.550 insta...',
    cabinBaggage: '7 Kgs Cabin | 15 Kgs Check-in',
    checkinBaggage: '15 Kgs Check-in',
    cancellation: '₹ 4,299 Onwards',
    dateChange: '₹ 3,499 Onwards',
    meals: 'Paid Meal',
    mealsIncluded: false,
    seat: 'Paid Seat',
    seatIncluded: false,
    recommended: true,
    insuranceIncluded: true,
    freeCancellationIncluded: true,
  },
  {
    id: 'upfront-standard',
    family: 'upfront',
    name: 'Upfront Lite',
    priceDelta: 4200,
    promoText: 'BOOKNOW: Get extra Rs.220 instant...',
    cabinBaggage: '7 Kgs Cabin | 20 Kgs Check-in',
    checkinBaggage: '20 Kgs Check-in',
    cancellation: '₹ 1,999 Onwards',
    dateChange: '₹ 499 Onwards',
    meals: 'Complimentary snack box',
    mealsIncluded: true,
    seat: 'Front-row XL seat included',
    seatIncluded: true,
  },
  {
    id: 'upfront-flex',
    family: 'upfront',
    name: 'Upfront Flex',
    priceDelta: 4950,
    promoText: 'EMTUPI: Save Rs.350 extra via UPI...',
    cabinBaggage: '7 Kgs Cabin | 25 Kgs Check-in',
    checkinBaggage: '25 Kgs Check-in',
    cancellation: '₹ 999 Onwards',
    dateChange: 'Free Date Change',
    meals: 'Chef-curated hot meal & drink',
    mealsIncluded: true,
    seat: 'Priority front-row seat',
    seatIncluded: true,
    recommended: true,
  },
  {
    id: 'upfront-exclusive',
    family: 'upfront',
    name: 'Upfront Exclusive',
    priceDelta: 5600,
    promoText: 'EMTSECURE: Get extra Rs.550 insta...',
    cabinBaggage: '10 Kgs Cabin | 30 Kgs Check-in',
    checkinBaggage: '30 Kgs Check-in',
    cancellation: 'Free Cancellation',
    dateChange: 'Free Date Change',
    meals: 'Chef-curated hot meal & drink',
    mealsIncluded: true,
    seat: 'Priority front-row seat',
    seatIncluded: true,
    insuranceIncluded: true,
    freeCancellationIncluded: true,
  },
];

export const PROTECTION_PLANS: ProtectionPlan[] = [
  {
    id: 'cancel',
    title: 'Free Cancellation for Any Reason',
    description: 'Instant refund of approx ₹ 6,228 on cancellations 24 hrs before departure.',
    originalPrice: 1349,
    price: 810,
    tip: '100% base fare refund up to 24 hrs before departure, no medical proof required.',
  },
  {
    id: 'date-change',
    title: 'Free Date Change',
    description: 'Modify your travel dates before 24 Hrs of departure, absolutely free of charge.',
    originalPrice: 1038,
    price: 623,
  },
  {
    id: 'easefly',
    title: 'EaseFly (Free Cancellation + Free Date Change)',
    description: 'Enjoy instant refunds on canceled flights or change your travel date for free.',
    originalPrice: 1659,
    price: 996,
  },
];

export const DONATION_OPTIONS = [10, 20, 50, 100];

export interface CabinConfig {
  id: 'First' | 'Business' | 'Premium Economy' | 'Economy';
  label: string;
  layoutLabel: string;
  rowRangeLabel: string;
  startRow: number;
  endRow: number;
  leftCols: string[];
  centerCols: string[];
  rightCols: string[];
  extraLegroomRows: number[];
}

export const CABIN_CONFIGS: CabinConfig[] = [
  {
    id: 'First',
    label: 'First',
    layoutLabel: '1-2-1',
    rowRangeLabel: 'Rows 1–2',
    startRow: 1,
    endRow: 2,
    leftCols: ['A'],
    centerCols: ['D', 'F'],
    rightCols: ['J'],
    extraLegroomRows: [1],
  },
  {
    id: 'Business',
    label: 'Business',
    layoutLabel: '2-2-2',
    rowRangeLabel: 'Rows 3–7',
    startRow: 3,
    endRow: 7,
    leftCols: ['A', 'B'],
    centerCols: ['D', 'F'],
    rightCols: ['H', 'J'],
    extraLegroomRows: [3],
  },
  {
    id: 'Premium Economy',
    label: 'Premium Economy',
    layoutLabel: '2-3-2',
    rowRangeLabel: 'Rows 8–12',
    startRow: 8,
    endRow: 12,
    leftCols: ['A', 'B'],
    centerCols: ['D', 'E', 'F'],
    rightCols: ['H', 'J'],
    extraLegroomRows: [8],
  },
  {
    id: 'Economy',
    label: 'Economy',
    layoutLabel: '3-3-3',
    rowRangeLabel: 'Rows 13–35',
    startRow: 13,
    endRow: 35,
    leftCols: ['A', 'B', 'C'],
    centerCols: ['D', 'E', 'F'],
    rightCols: ['G', 'H', 'J'],
    extraLegroomRows: [13, 24],
  },
];

function isDeterministicOccupied(legSeed: number, row: number, colIndex: number, totalRows: number): boolean {
  // Always keep bulkhead / exit row mostly open so extra legroom is easy to try
  if (row === 1 || row === 3 || row === 8 || row === 13 || row === 24) {
    return (row * 7 + colIndex * 5 + legSeed * 3) % 11 === 0;
  }
  const hash = (row * 31 + colIndex * 17 + legSeed * 13 + totalRows) % 19;
  return hash === 1 || hash === 4 || hash === 9 || hash === 14;
}

function generateWideBodyRows(legSeed: number): SeatCell[][] {
  const rows: SeatCell[][] = [];
  for (const cabin of CABIN_CONFIGS) {
    const allCols = [...cabin.leftCols, ...cabin.centerCols, ...cabin.rightCols];
    for (let r = cabin.startRow; r <= cabin.endRow; r++) {
      const isExtra = cabin.extraLegroomRows.includes(r);
      const rowCells: SeatCell[] = allCols.map((col, idx) => {
        const occupied = isDeterministicOccupied(legSeed, r, idx, 35);
        const isWindow = idx === 0 || idx === allCols.length - 1;
        const isMiddle =
          (cabin.id === 'Premium Economy' && col === 'E') ||
          (cabin.id === 'Economy' && (col === 'B' || col === 'E' || col === 'H'));

        let price = 0;
        let status: SeatCell['status'] = 'standard';

        if (occupied) {
          status = 'occupied';
          price = 0;
        } else if (cabin.id === 'First') {
          status = isExtra ? 'extra' : 'standard';
          price = isExtra ? 4200 : isWindow ? 3200 : 2600;
        } else if (cabin.id === 'Business') {
          status = isExtra ? 'extra' : 'standard';
          price = isExtra ? 2200 : isWindow ? 1500 : 1200;
        } else if (cabin.id === 'Premium Economy') {
          status = isExtra ? 'extra' : 'standard';
          price = isExtra ? 1150 : isMiddle ? 450 : isWindow ? 800 : 650;
        } else {
          if (isExtra) {
            status = 'extra';
            price = r === 24 ? 850 : 750;
          } else if (isMiddle && r >= 18 && r % 2 === 0) {
            status = 'free';
            price = 0;
          } else {
            status = 'standard';
            price = isWindow ? 350 : isMiddle ? 150 : 250;
          }
        }

        return {
          code: `${r}${col}`,
          row: r,
          col,
          cabin: cabin.id,
          price,
          status,
        };
      });
      rows.push(rowCells);
    }
  }
  return rows;
}

export const SEAT_MAP_ROWS: Record<string, SeatCell[][]> = {
  'LEG-1': generateWideBodyRows(1),
  'LEG-2': generateWideBodyRows(2),
};

export const MEALS: MealItem[] = [
  {
    id: 'vegan',
    name: 'Vegan meal',
    description: 'Plant-based quinoa & grilled veggie bowl',
    price: 400,
    isVeg: true,
    badgeColor: 'bg-success-soft text-success',
    iconKey: 'eco',
  },
  {
    id: '6e-eats',
    name: '6E Eats choice & beverage',
    description: 'Warm regional snack box with hot drink',
    price: 400,
    isVeg: true,
    badgeColor: 'bg-light-primary-container text-light-primary',
    iconKey: 'lunch',
  },
  {
    id: 'veg-biryani',
    name: 'Veg Biryani',
    description: 'Fragrant basmati rice with mint raita',
    price: 400,
    isVeg: true,
    badgeColor: 'bg-warning-soft text-brand-orange',
    iconKey: 'rice',
  },
  {
    id: 'paneer-sandwich',
    name: 'Paneer Tikka Sandwich',
    description: 'Multigrain bread with spiced cottage cheese',
    price: 400,
    isVeg: true,
    badgeColor: 'bg-success-soft text-success',
    iconKey: 'sandwich',
  },
  {
    id: 'jain-meal',
    name: 'Jain meal',
    description: 'Freshly prepared without onion, garlic or root veg',
    price: 400,
    isVeg: true,
    badgeColor: 'bg-success-soft text-success',
    iconKey: 'spa',
  },
  {
    id: 'chicken-junglee',
    name: 'Chicken Junglee',
    description: 'Signature shredded chicken & herb croissant',
    price: 500,
    isVeg: false,
    badgeColor: 'bg-light-error-container text-light-error',
    iconKey: 'nonveg',
  },
];

export const BAGGAGE_ADDONS: BaggageAddon[] = [
  { id: 'bag-5', label: 'Extra 5 Kg Check-in Baggage', description: 'Pre-book online and save up to 25% vs airport fees', price: 1450 },
  { id: 'bag-10', label: 'Extra 10 Kg Check-in Baggage', description: 'Ideal for longer domestic stays and shopping', price: 2700 },
  { id: 'bag-15', label: 'Extra 15 Kg Check-in Baggage', description: 'Maximum extra allowance per adult traveller', price: 3900 },
];

export const POPULAR_ADDONS: BaggageAddon[] = [
  { id: 'fast-forward', label: 'Fast Forward Priority', description: 'Priority check-in and early baggage delivery', price: 450 },
  { id: 'lounge', label: 'Domestic Airport Lounge Access', description: '2-hour access with buffet & Wi-Fi at DEL Terminal 1', price: 1199 },
  { id: 'delayed-bag', label: 'Instant Delay Alert SMS', description: 'Real-time WhatsApp & SMS gate and baggage updates', price: 99 },
];

export const OPTIONAL_LIST_ADDONS = [
  { id: 'list-seat-4f', label: 'Standard Window Seat (4F)', price: 200 },
  { id: 'list-meal-biryani', label: 'Veg Biryani + Beverage', price: 400 },
  { id: 'list-meal-chicken', label: 'Chicken Junglee Sandwich', price: 500 },
  { id: 'list-bag-5', label: 'Extra 5 Kg Check-in Baggage', price: 1450 },
];

export function formatINR(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateCompact(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
}

export function getFareById(id: FareOption['id']): FareOption {
  return FARE_OPTIONS.find((f) => f.id === id) ?? FARE_OPTIONS[0];
}

export function getFlightById(id: string): Flight {
  return FLIGHTS.find((f) => f.id === id) ?? FLIGHTS[0];
}

export function getDatePriceDelta(dateStr: string): number {
  return DATE_FARE_STRIP.find((d) => d.date === dateStr)?.priceDelta ?? 0;
}

export function getSpecialFareDiscount(specialFare: string | null): number {
  const found = SPECIAL_FARES.find((s) => s.id === specialFare);
  return found ? found.discount : 0;
}

export function computePromoDiscount(code: string | null, fareSubtotal: number): number {
  if (!code) return 0;
  const offer = PROMO_OFFERS.find((p) => p.code.toUpperCase() === code.toUpperCase());
  if (!offer) return 0;
  if (offer.discountType === 'flat') return offer.value;
  const pct = Math.round((fareSubtotal * offer.value) / 100);
  return offer.maxDiscount ? Math.min(pct, offer.maxDiscount) : pct;
}
