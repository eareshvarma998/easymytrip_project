export type AppScreen = 'search' | 'results' | 'review' | 'seats' | 'meals' | 'payment';

export type TripType = 'One Way' | 'Round Trip' | 'Multicity';

export type CabinClass = 'Economy' | 'Premium Economy' | 'Business' | 'First';

export type SpecialFareId = 'defence' | 'students' | 'senior' | 'doctors' | null;

export type AddonPreferenceMode = 'step' | 'list' | 'ask';

export type SortMode = 'best' | 'cheapest' | 'fastest' | 'earliest' | 'latest';

export interface Airport {
  code: string;
  city: string;
  name: string;
  terminal: string;
}

export interface SearchState {
  tripType: TripType;
  fromCode: string;
  toCode: string;
  departureDate: string; // YYYY-MM-DD
  returnDate: string; // YYYY-MM-DD
  adults: number;
  children: number;
  infants: number;
  cabinClass: CabinClass;
  specialFare: SpecialFareId;
}

export interface FareOption {
  id: 'saver' | 'flexiplus' | 'emtexclusive' | 'upfront-standard' | 'upfront-flex' | 'upfront-exclusive';
  family: 'economy' | 'upfront';
  name: string;
  priceDelta: number;
  promoText: string;
  cabinBaggage: string;
  checkinBaggage: string;
  cancellation: string;
  dateChange: string;
  meals: string;
  mealsIncluded: boolean;
  seat: string;
  seatIncluded: boolean;
  recommended?: boolean;
  insuranceIncluded?: boolean;
  freeCancellationIncluded?: boolean;
}

export interface FlightLeg {
  fromCode: string;
  fromCity: string;
  fromTerminal: string;
  toCode: string;
  toCity: string;
  toTerminal: string;
  depTime: string;
  arrTime: string;
  duration: string;
  flightNumber: string;
}

export interface Flight {
  id: string;
  airline: string;
  airlineCode: string;
  airlineColor: string;
  flightNumber: string;
  depTime: string;
  arrTime: string;
  duration: string;
  durationMinutes: number;
  stops: number;
  stopLabel: string;
  layoverCode?: string;
  layoverDuration?: string;
  basePrice: number; // total per adult matching design display
  baseFareComponent: number;
  taxesComponent: number;
  lockPriceFee: number;
  promoText: string;
  nextDay?: boolean;
}

export interface ProtectionPlan {
  id: 'none' | 'cancel' | 'date-change' | 'easefly';
  title: string;
  description: string;
  originalPrice: number;
  price: number;
  tip?: string;
}

export interface MealItem {
  id: string;
  name: string;
  description: string;
  price: number;
  isVeg: boolean;
  badgeColor: string;
  iconKey: 'eco' | 'lunch' | 'rice' | 'sandwich' | 'spa' | 'nonveg';
}

export interface BaggageAddon {
  id: string;
  label: string;
  description: string;
  price: number;
}

export interface Traveller {
  id: string;
  type: 'Adult' | 'Child' | 'Infant';
  title: 'Mr' | 'Ms' | 'Mrs' | 'Master';
  firstName: string;
  lastName: string;
}

export interface SeatCell {
  code: string;
  row: number;
  col: string;
  cabin: CabinClass;
  price: number;
  status: 'occupied' | 'free' | 'standard' | 'extra';
}

export interface DateFareItem {
  date: string; // YYYY-MM-DD
  label: string; // Jan 14
  dayName: string; // Thu
  priceDelta: number;
}

export interface PromoOffer {
  code: string;
  title: string;
  description: string;
  discountType: 'flat' | 'percent';
  value: number;
  maxDiscount?: number;
}

export interface SavedBooking {
  reference: string;
  bookedAt: string;
  fromCode: string;
  toCode: string;
  date: string;
  airline: string;
  flightNumber: string;
  depTime: string;
  arrTime: string;
  fareName: string;
  travellerName: string;
  grandTotal: number;
  paymentMethod: string;
}

export interface BookingState {
  selectedFlightId: string;
  selectedFareId: FareOption['id'];
  selectedFareName: string;
  selectedFareFamily: 'economy' | 'upfront';
  cfarAdded: boolean;
  protectionPlanId: ProtectionPlan['id'];
  donationAmount: number;
  insuranceSelected: boolean;
  baggageProtectionAdded: boolean;
  promoCode: string | null;
  travellers: Traveller[];
  contactEmail: string;
  contactPhone: string;
  addonMode: AddonPreferenceMode;
  selectedSeatsByLeg: Record<string, Record<string, string>>; // legKey -> { travellerId: seatCode }
  mealQuantities: Record<string, number>;
  extraBaggageIds: string[];
  popularAddonIds: string[];
  listAddonIds: string[];
  lockedFlightIds: string[];
  paymentMethod: 'upi' | 'card' | 'wallets' | 'netbanking';
  paymentConfirmed: boolean;
  bookingReference: string | null;
}

export interface UserAccount {
  loggedIn: boolean;
  name: string;
  email: string;
  walletBalance: number;
}
