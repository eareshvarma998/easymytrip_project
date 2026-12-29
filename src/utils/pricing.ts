import {
  BAGGAGE_ADDONS,
  MEALS,
  OPTIONAL_LIST_ADDONS,
  POPULAR_ADDONS,
  PROTECTION_PLANS,
  SEAT_MAP_ROWS,
  computePromoDiscount,
  getDatePriceDelta,
  getFareById,
  getFlightById,
  getSpecialFareDiscount,
} from '../data/flights';
import { BookingState, CabinClass, SearchState } from '../types';

export interface SeatChargeDetail {
  legKey: string;
  travellerId: string;
  travellerName: string;
  seatCode: string;
  cabin: CabinClass;
  price: number;
}

export interface PriceBreakdown {
  baseFarePerAdult: number;
  taxesPerAdult: number;
  fareDeltaPerAdult: number;
  totalBaseFare: number;
  totalTaxes: number;
  fareSubtotal: number;
  specialFareDiscount: number;
  cfarFee: number;
  protectionFee: number;
  donationFee: number;
  insuranceFee: number;
  baggageProtectionFee: number;
  seatFee: number;
  seatDetails: SeatChargeDetail[];
  mealFee: number;
  extraBaggageFee: number;
  popularAddonsFee: number;
  listAddonsFee: number;
  othersTotal: number;
  promoDiscount: number;
  grandTotal: number;
  paidTravellers: number;
}

export function getSeatCell(legKey: string, seatCode: string | null | undefined) {
  if (!seatCode) return null;
  const rows = SEAT_MAP_ROWS[legKey] ?? [];
  for (const row of rows) {
    const found = row.find((s) => s.code === seatCode);
    if (found) return found;
  }
  return null;
}

export function getSeatPrice(legKey: string, seatCode: string | null | undefined): number {
  return getSeatCell(legKey, seatCode)?.price ?? 0;
}

export function computePriceBreakdown(search: SearchState, booking: BookingState): PriceBreakdown {
  const flight = getFlightById(booking.selectedFlightId);
  const fare = getFareById(booking.selectedFareId);
  const dateDelta = getDatePriceDelta(search.departureDate);
  const paidTravellers = Math.max(1, search.adults + search.children);

  const cabinMultiplier =
    search.cabinClass === 'Premium Economy'
      ? 1.35
      : search.cabinClass === 'Business'
        ? 2.2
        : search.cabinClass === 'First'
          ? 3.1
          : 1;

  const baseFarePerAdult = Math.round((flight.baseFareComponent + dateDelta) * cabinMultiplier);
  const taxesPerAdult = Math.round(flight.taxesComponent * (cabinMultiplier > 1 ? 1.15 : 1));
  const fareDeltaPerAdult = fare.priceDelta;

  const totalBaseFare = (baseFarePerAdult + fareDeltaPerAdult) * search.adults + Math.round((baseFarePerAdult + fareDeltaPerAdult) * 0.75) * search.children + 1500 * search.infants;
  const totalTaxes = taxesPerAdult * search.adults + Math.round(taxesPerAdult * 0.8) * search.children;
  const fareSubtotal = totalBaseFare + totalTaxes;

  const specialFareDiscount = getSpecialFareDiscount(search.specialFare) * paidTravellers;

  const cfarFee = booking.cfarAdded && !fare.freeCancellationIncluded ? 499 * paidTravellers : 0;

  const protectionPlan = PROTECTION_PLANS.find((p) => p.id === booking.protectionPlanId);
  const protectionFee = protectionPlan ? protectionPlan.price * paidTravellers : 0;

  const donationFee = booking.donationAmount;
  const insuranceFee = booking.insuranceSelected && !fare.insuranceIncluded ? 249 * paidTravellers : 0;
  const baggageProtectionFee = booking.baggageProtectionAdded ? 95 * paidTravellers : 0;

  let seatFee = 0;
  const seatDetails: SeatChargeDetail[] = [];
  Object.entries(booking.selectedSeatsByLeg).forEach(([legKey, travellerMap]) => {
    Object.entries(travellerMap ?? {}).forEach(([travellerId, code]) => {
      if (!code) return;
      const cell = getSeatCell(legKey, code);
      if (!cell) return;
      const trav = booking.travellers.find((t) => t.id === travellerId);
      const travLabel = trav
        ? (trav.firstName.trim() ? `${trav.firstName} ${trav.lastName}`.trim() : `${trav.type} ${booking.travellers.indexOf(trav) + 1}`)
        : travellerId;
      seatFee += cell.price;
      seatDetails.push({
        legKey,
        travellerId,
        travellerName: travLabel,
        seatCode: code,
        cabin: cell.cabin,
        price: cell.price,
      });
    });
  });

  let mealFee = 0;
  Object.entries(booking.mealQuantities).forEach(([mealId, qty]) => {
    const meal = MEALS.find((m) => m.id === mealId);
    if (meal && qty > 0) mealFee += meal.price * qty;
  });

  const extraBaggageFee = booking.extraBaggageIds.reduce((sum, id) => {
    const item = BAGGAGE_ADDONS.find((b) => b.id === id);
    return sum + (item?.price ?? 0);
  }, 0);

  const popularAddonsFee = booking.popularAddonIds.reduce((sum, id) => {
    const item = POPULAR_ADDONS.find((p) => p.id === id);
    return sum + (item?.price ?? 0);
  }, 0);

  const listAddonsFee = booking.listAddonIds.reduce((sum, id) => {
    const item = OPTIONAL_LIST_ADDONS.find((a) => a.id === id);
    return sum + (item?.price ?? 0);
  }, 0);

  const othersTotal =
    cfarFee +
    protectionFee +
    donationFee +
    insuranceFee +
    baggageProtectionFee +
    seatFee +
    mealFee +
    extraBaggageFee +
    popularAddonsFee +
    listAddonsFee;

  const promoDiscount = computePromoDiscount(booking.promoCode, fareSubtotal);

  const grandTotal = Math.max(0, fareSubtotal + othersTotal - specialFareDiscount - promoDiscount);

  return {
    baseFarePerAdult,
    taxesPerAdult,
    fareDeltaPerAdult,
    totalBaseFare,
    totalTaxes,
    fareSubtotal,
    specialFareDiscount,
    cfarFee,
    protectionFee,
    donationFee,
    insuranceFee,
    baggageProtectionFee,
    seatFee,
    seatDetails,
    mealFee,
    extraBaggageFee,
    popularAddonsFee,
    listAddonsFee,
    othersTotal,
    promoDiscount,
    grandTotal,
    paidTravellers,
  };
}
