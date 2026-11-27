import { formatCurrency, type CurrencyCode } from './travelLogic';

export type AddOnRegion = 'kenya' | 'tanzania-zanzibar';

export interface OptionalAddOnItem {
  id: string;
  region: AddOnRegion;
  activity: string;
  location: string;
  minPriceUsd: number;
  maxPriceUsd: number;
  notes: string;
}

export const OPTIONAL_ADD_ONS: OptionalAddOnItem[] = [
  {
    id: 'kenya-balloon-mara',
    region: 'kenya',
    activity: 'Sunrise Hot-Air Balloon Safari',
    location: 'Masai Mara',
    minPriceUsd: 480,
    maxPriceUsd: 550,
    notes:
      'Includes ~1-hour flight, camp transfers, champagne bush breakfast, and the $50 reserve balloon fee.',
  },
  {
    id: 'kenya-balloon-amboseli',
    region: 'kenya',
    activity: 'Sunrise Hot-Air Balloon Safari',
    location: 'Amboseli',
    minPriceUsd: 450,
    maxPriceUsd: 450,
    notes:
      'Flight over the plains with Mt. Kilimanjaro views + bush breakfast (excludes daily park entry).',
  },
  {
    id: 'kenya-maasai-village',
    region: 'kenya',
    activity: 'Maasai Village Cultural Visit',
    location: 'Masai Mara / Amboseli',
    minPriceUsd: 30,
    maxPriceUsd: 50,
    notes:
      'Guided village tour, traditional dances, and homestead visit paid directly to community elders.',
  },
  {
    id: 'kenya-nature-walk',
    region: 'kenya',
    activity: 'Guided Nature / Bush Walk',
    location: 'Lake Naivasha / Conservancies',
    minPriceUsd: 40,
    maxPriceUsd: 80,
    notes:
      'Walking safari with an armed ranger (or boat ride on Lake Naivasha + Crescent Island walk).',
  },
  {
    id: 'kenya-night-drive',
    region: 'kenya',
    activity: 'Night Game Drive',
    location: 'Mara Conservancies',
    minPriceUsd: 80,
    maxPriceUsd: 120,
    notes:
      'Only permitted in private conservancies bordering the main Masai Mara reserve; uses spotlighting.',
  },
  {
    id: 'tz-balloon-serengeti',
    region: 'tanzania-zanzibar',
    activity: 'Sunrise Hot-Air Balloon Safari',
    location: 'Serengeti',
    minPriceUsd: 599,
    maxPriceUsd: 599,
    notes:
      'Includes 1-hour flight, lodge transfer, champagne breakfast, park balloon fee, and VAT.',
  },
  {
    id: 'tz-balloon-tarangire',
    region: 'tanzania-zanzibar',
    activity: 'Sunrise Hot-Air Balloon Safari',
    location: 'Tarangire',
    minPriceUsd: 550,
    maxPriceUsd: 550,
    notes:
      'Quieter alternative with baobab landscapes and elephant herds; includes government fees.',
  },
  {
    id: 'tz-olduvai-gorge',
    region: 'tanzania-zanzibar',
    activity: 'Olduvai Gorge & Shifting Sands',
    location: 'Ngorongoro Area',
    minPriceUsd: 35,
    maxPriceUsd: 50,
    notes:
      'Stopover museum visit en route between Ngorongoro Crater and Serengeti.',
  },
  {
    id: 'znz-spice-farm',
    region: 'tanzania-zanzibar',
    activity: 'Zanzibar Spice Farm Tour',
    location: 'Zanzibar',
    minPriceUsd: 25,
    maxPriceUsd: 45,
    notes:
      'Half-day guided tour with fruit tasting and transfers (farm entry alone is ~$10–$15, plus guide/transport).',
  },
  {
    id: 'znz-prison-island',
    region: 'tanzania-zanzibar',
    activity: 'Prison Island (Changuu) & Snorkeling',
    location: 'Zanzibar (Stone Town)',
    minPriceUsd: 45,
    maxPriceUsd: 70,
    notes:
      'Includes private boat transfer, giant tortoise sanctuary entry ($4), and snorkeling gear.',
  },
  {
    id: 'znz-stone-town',
    region: 'tanzania-zanzibar',
    activity: 'Stone Town Guided Walking Tour',
    location: 'Zanzibar',
    minPriceUsd: 25,
    maxPriceUsd: 40,
    notes:
      '2–3 hour historical tour covering the Old Fort, House of Wonders, and Darajani Market.',
  },
  {
    id: 'znz-safari-blue',
    region: 'tanzania-zanzibar',
    activity: 'Safari Blue (Full-Day Dhow Cruise)',
    location: 'Menai Bay, Zanzibar',
    minPriceUsd: 75,
    maxPriceUsd: 110,
    notes:
      'Full-day sailing, sandbank relaxation, snorkeling, and seafood BBQ lunch.',
  },
];

export function filterOptionalAddOns(
  items: OptionalAddOnItem[],
  region: AddOnRegion | 'all'
): OptionalAddOnItem[] {
  if (region === 'all') return items;
  return items.filter((item) => item.region === region);
}

export function formatAddOnPriceRange(
  minPriceUsd: number,
  maxPriceUsd: number,
  currency: CurrencyCode
): string {
  if (minPriceUsd === maxPriceUsd) {
    return formatCurrency(minPriceUsd, currency);
  }
  return `${formatCurrency(minPriceUsd, currency)} – ${formatCurrency(maxPriceUsd, currency)}`;
}

export function calculateOptionalAddOnsEstimate(
  selectedAddOnIds: string[],
  travelers: number
): {
  selectedItems: OptionalAddOnItem[];
  minTotalUsd: number;
  maxTotalUsd: number;
  midpointTotalUsd: number;
} {
  const safeTravelers = Number.isFinite(travelers)
    ? Math.max(1, Math.floor(travelers))
    : 1;
  const uniqueIds = Array.from(new Set(selectedAddOnIds));
  const selectedItems = uniqueIds
    .map((id) => OPTIONAL_ADD_ONS.find((item) => item.id === id))
    .filter((item): item is OptionalAddOnItem => Boolean(item));

  let minPerGuest = 0;
  let maxPerGuest = 0;
  for (const item of selectedItems) {
    minPerGuest += item.minPriceUsd;
    maxPerGuest += item.maxPriceUsd;
  }

  const minTotalUsd = minPerGuest * safeTravelers;
  const maxTotalUsd = maxPerGuest * safeTravelers;
  const midpointTotalUsd = Math.round((minTotalUsd + maxTotalUsd) / 2);

  return {
    selectedItems,
    minTotalUsd,
    maxTotalUsd,
    midpointTotalUsd,
  };
}
