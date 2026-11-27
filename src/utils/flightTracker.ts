export type AirportCode = 'NBO' | 'MBA' | 'JRO' | 'ZNZ' | 'WIL' | 'UKA';

export interface AirportHub {
  code: AirportCode;
  name: string;
  cityCountry: string;
  terminalMeetingPoint: string;
  lat: number;
  lng: number;
  googleMapsUrl: string;
  recommendedPackageId: string;
}

export const EAST_AFRICA_AIRPORTS: AirportHub[] = [
  {
    code: 'NBO',
    name: 'Jomo Kenyatta International Airport (JKIA)',
    cityCountry: 'Nairobi, Kenya',
    terminalMeetingPoint: 'Terminal 1A / 1B International Arrivals Exit · Cradle and Trails Tours Placard',
    lat: -1.3192,
    lng: 36.9278,
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Jomo+Kenyatta+International+Airport+Nairobi',
    recommendedPackageId: 'bush-beach-combo',
  },
  {
    code: 'MBA',
    name: 'Moi International Airport',
    cityCountry: 'Mombasa, Kenya',
    terminalMeetingPoint: 'Main Arrivals Concourse outside Customs · Cradle and Trails Tours Driver Desk',
    lat: -4.0348,
    lng: 39.5942,
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Moi+International+Airport+Mombasa',
    recommendedPackageId: 'coastal-explorer',
  },
  {
    code: 'JRO',
    name: 'Kilimanjaro International Airport',
    cityCountry: 'Arusha / Moshi, Tanzania',
    terminalMeetingPoint: 'Arrivals Curbside Gate B · Cradle and Trails 4x4 Transfer Team',
    lat: -3.4294,
    lng: 37.0745,
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Kilimanjaro+International+Airport+Tanzania',
    recommendedPackageId: 'serengeti-tanzania',
  },
  {
    code: 'ZNZ',
    name: 'Abeid Amani Karume International Airport',
    cityCountry: 'Stone Town, Zanzibar',
    terminalMeetingPoint: 'Terminal 3 Arrivals Hall Exit · Cradle and Trails Coastal Rep',
    lat: -6.222,
    lng: 39.2249,
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Abeid+Amani+Karume+International+Airport+Zanzibar',
    recommendedPackageId: 'kenya-tanzania-combo',
  },
  {
    code: 'WIL',
    name: 'Wilson Airport (Bush Safari Hub)',
    cityCountry: 'Nairobi, Kenya',
    terminalMeetingPoint: 'Safarilink / AirKenya Passenger Lounge Forecourt',
    lat: -1.3217,
    lng: 36.8148,
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Wilson+Airport+Nairobi',
    recommendedPackageId: 'bush-beach-combo',
  },
  {
    code: 'UKA',
    name: 'Ukunda / Diani Airstrip',
    cityCountry: 'Diani Beach, South Coast Kenya',
    terminalMeetingPoint: 'Main Airstrip Gate · 10-min Resort Transfer by Cradle and Trails Tours',
    lat: -4.2969,
    lng: 39.5714,
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Ukunda+Airstrip+Diani+Beach',
    recommendedPackageId: 'coastal-explorer',
  },
];

interface FlightPatternRule {
  pattern: RegExp;
  airline: string;
  originRoute: string;
  airportCode: AirportCode;
  estimatedArrivalEat: string;
  pickupWindowNote: string;
}

const KNOWN_FLIGHT_RULES: FlightPatternRule[] = [
  {
    pattern: /^KQ1(0[0-9]|1[0-9])$/,
    airline: 'Kenya Airways',
    originRoute: 'London Heathrow / Paris / Amsterdam -> Nairobi JKIA',
    airportCode: 'NBO',
    estimatedArrivalEat: '05:45 EAT (Morning Express Transfer)',
    pickupWindowNote: '4x4 driver waits 30 min prior; clears immigration to Maasai Mara or Wilson hop.',
  },
  {
    pattern: /^KQ6(0[0-9]|1[0-9])$/,
    airline: 'Kenya Airways',
    originRoute: 'Nairobi JKIA -> Mombasa Moi Intl',
    airportCode: 'MBA',
    estimatedArrivalEat: '09:15 EAT (Coastal Connection)',
    pickupWindowNote: 'Direct Likoni / Dongo Kundu bypass transfer to Diani or Mombasa resort.',
  },
  {
    pattern: /^EK7(1[9]|2[1])$/,
    airline: 'Emirates',
    originRoute: 'Dubai (DXB) -> Nairobi JKIA',
    airportCode: 'NBO',
    estimatedArrivalEat: '14:25 EAT (Afternoon Safari Check-In)',
    pickupWindowNote: 'Same-day Nairobi hotel drop-off or evening SGR coastal connection.',
  },
  {
    pattern: /^QR13(3[5-9]|4[0-9])$/,
    airline: 'Qatar Airways',
    originRoute: 'Doha (DOH) -> Nairobi / Kilimanjaro',
    airportCode: 'NBO',
    estimatedArrivalEat: '07:50 EAT (Morning Safari Departure)',
    pickupWindowNote: 'Ideal timing for direct Rift Valley drive to Maasai Mara or Amboseli.',
  },
  {
    pattern: /^KL5(6[0-9]|7[0-9])$/,
    airline: 'KLM Royal Dutch Airlines',
    originRoute: 'Amsterdam (AMS) -> Kilimanjaro / Nairobi',
    airportCode: 'JRO',
    estimatedArrivalEat: '20:30 EAT (Arusha Overnight)',
    pickupWindowNote: 'Evening meet-and-greet at JRO for Arusha lodge before Serengeti sunrise.',
  },
  {
    pattern: /^PW[47]\d{2}$/,
    airline: 'Precision Air',
    originRoute: 'Dar es Salaam / Nairobi -> Kilimanjaro / Zanzibar',
    airportCode: 'ZNZ',
    estimatedArrivalEat: '11:40 EAT (Island Transfer)',
    pickupWindowNote: 'Private A/C van to Stone Town, Nungwi, or Paje beachfront resorts.',
  },
  {
    pattern: /^(SL|AK|JM)\d{2,4}$/,
    airline: 'Safarilink / AirKenya / Jambojet',
    originRoute: 'Wilson / JKIA -> Ukunda Diani or Mombasa',
    airportCode: 'UKA',
    estimatedArrivalEat: '12:15 EAT (Airstrip Transfer)',
    pickupWindowNote: 'Driver meets outside Ukunda gate; 10 minutes to Diani Beach resorts.',
  },
];

export const SAMPLE_FLIGHT_NUMBERS = [
  'KQ101',
  'KQ604',
  'KL571',
  'PW715',
  'JM862',
] as const;

export interface FlightArrivalResult {
  flightNumber: string;
  isValid: boolean;
  airline: string;
  originRoute: string;
  estimatedArrivalEat: string;
  pickupWindowNote: string;
  airport: AirportHub;
  bufferMinutesRecommended: number;
}

export function normalizeFlightNumber(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function calculateHaversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return Math.round(2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

export function lookupFlightArrival(
  rawFlightNumber: string,
  airportOverride?: AirportCode
): FlightArrivalResult {
  const normalized = normalizeFlightNumber(rawFlightNumber);
  const formatValid = /^[A-Z0-9]{2,3}\d{1,4}[A-Z]?$/.test(normalized);

  const matchedRule = KNOWN_FLIGHT_RULES.find((rule) =>
    rule.pattern.test(normalized)
  );

  let airportCode: AirportCode = airportOverride ?? matchedRule?.airportCode ?? 'NBO';
  if (!airportOverride && !matchedRule && normalized) {
    if (normalized.startsWith('ET') || normalized.startsWith('BA') || normalized.startsWith('LH')) {
      airportCode = 'NBO';
    } else if (normalized.startsWith('TC') || normalized.startsWith('PW')) {
      airportCode = 'JRO';
    } else if (normalized.startsWith('JM')) {
      airportCode = 'MBA';
    }
  }

  const airport =
    EAST_AFRICA_AIRPORTS.find((a) => a.code === airportCode) ??
    EAST_AFRICA_AIRPORTS[0];

  const airline =
    matchedRule?.airline ??
    (normalized.startsWith('KQ')
      ? 'Kenya Airways'
      : normalized.startsWith('BA')
        ? 'British Airways'
        : normalized.startsWith('EK')
          ? 'Emirates'
          : normalized.startsWith('QR')
            ? 'Qatar Airways'
            : normalized.startsWith('ET')
              ? 'Ethiopian Airlines'
              : normalized.startsWith('KL')
                ? 'KLM Royal Dutch Airlines'
                : normalized.startsWith('LH')
                  ? 'Lufthansa'
                  : normalized.startsWith('JM')
                    ? 'Jambojet'
                    : normalized.startsWith('PW')
                      ? 'Precision Air'
                      : 'International / Regional Carrier');

  const originRoute =
    matchedRule?.originRoute ??
    `Inbound flight to ${airport.name} (${airport.code})`;
  const estimatedArrivalEat =
    matchedRule?.estimatedArrivalEat ??
    'Live EAT sync confirmed upon booking dossier';
  const pickupWindowNote =
    matchedRule?.pickupWindowNote ??
    `Cradle and Trails Tours driver tracks ${normalized || 'flight'} tail-landing status and waits 60 minutes free at ${airport.terminalMeetingPoint}.`;

  return {
    flightNumber: normalized,
    isValid: formatValid,
    airline,
    originRoute,
    estimatedArrivalEat,
    pickupWindowNote,
    airport,
    bufferMinutesRecommended: airport.code === 'UKA' || airport.code === 'WIL' ? 20 : 45,
  };
}
