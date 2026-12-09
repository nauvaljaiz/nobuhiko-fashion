import { INDONESIAN_CITIES } from '../data/seedCatalog';
import type { IndonesianCity, ShippingRate } from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 650000;

/**
 * Indonesian courier weight rounding rule:
 * Minimum 1 kg. Tolerance of +300g above each full kilogram (e.g., 1300g -> 1kg, 1301g -> 2kg).
 */
export function calculateChargeableKg(totalWeightGrams: number): number {
  const safeGrams = Math.max(0, Math.round(totalWeightGrams));
  if (safeGrams <= 1300) {
    return 1;
  }
  const extraGrams = safeGrams - 1300;
  return 1 + Math.ceil(extraGrams / 1000);
}

export function getCityById(cityId: string): IndonesianCity | undefined {
  return INDONESIAN_CITIES.find((c) => c.id === cityId);
}

/**
 * Automatic multi-courier shipping rate calculator from Bandung Atelier (Zone 1).
 */
export function calculateShippingRates(
  destinationCityId: string,
  totalWeightGrams: number,
  subtotalAmount = 0
): ShippingRate[] {
  const city = getCityById(destinationCityId) ?? INDONESIAN_CITIES[0];
  const kg = calculateChargeableKg(totalWeightGrams);
  const zoneMultiplier: Record<IndonesianCity['zone'], number> = {
    1: 1.0,
    2: 1.45,
    3: 2.1,
    4: 2.8,
    5: 3.7,
  };
  const z = zoneMultiplier[city.zone];
  const roundThousand = (val: number) => Math.max(8000, Math.round(val / 1000) * 1000);

  const isFreeReguler = subtotalAmount >= FREE_SHIPPING_THRESHOLD && city.zone <= 2;

  const baseRates: ShippingRate[] = [
    {
      id: `jne-reg-${city.id}`,
      courierCode: 'JNE',
      courierName: 'JNE',
      service: 'JNE REG (Reguler)',
      etd: city.zone <= 2 ? '2–3 hari' : city.zone <= 4 ? '3–5 hari' : '5–7 hari',
      cost: isFreeReguler ? 0 : roundThousand(14000 * z * kg),
      chargeableKg: kg,
      note: isFreeReguler ? 'Gratis ongkir pesanan di atas Rp 650.000' : 'Layanan ekonomis terpercaya',
    },
    {
      id: `jne-yes-${city.id}`,
      courierCode: 'JNE',
      courierName: 'JNE',
      service: 'JNE YES (Yakin Esok Sampai)',
      etd: city.zone <= 2 ? '1 hari' : '1–2 hari',
      cost: roundThousand(24000 * z * kg),
      chargeableKg: kg,
      note: 'Prioritas pengiriman cepat',
    },
    {
      id: `jnt-ez-${city.id}`,
      courierCode: 'JNT',
      courierName: 'J&T Express',
      service: 'J&T EZ (Reguler)',
      etd: city.zone <= 2 ? '2–3 hari' : '3–6 hari',
      cost: isFreeReguler ? 0 : roundThousand(15000 * z * kg),
      chargeableKg: kg,
      note: isFreeReguler ? 'Gratis ongkir pesanan di atas Rp 650.000' : 'Pickup harian 365 hari',
    },
    {
      id: `sicepat-reg-${city.id}`,
      courierCode: 'SICEPAT',
      courierName: 'SiCepat',
      service: 'SiCepat REG',
      etd: city.zone <= 2 ? '1–2 hari' : '3–5 hari',
      cost: isFreeReguler ? 0 : roundThousand(13000 * z * kg),
      chargeableKg: kg,
      note: isFreeReguler ? 'Gratis ongkir pesanan di atas Rp 650.000' : 'Tarif hemat & pelacakan akurat',
    },
    {
      id: `sicepat-best-${city.id}`,
      courierCode: 'SICEPAT',
      courierName: 'SiCepat',
      service: 'SiCepat BEST (Besok Sampai)',
      etd: city.zone <= 2 ? '1 hari' : '2 hari',
      cost: roundThousand(21000 * z * kg),
      chargeableKg: kg,
      note: 'Garansi cepat sampai esok hari',
    },
    {
      id: `anteraja-reg-${city.id}`,
      courierCode: 'ANTERAJA',
      courierName: 'AnterAja',
      service: 'AnterAja Reguler',
      etd: city.zone <= 2 ? '2–3 hari' : '4–6 hari',
      cost: roundThousand(12500 * z * kg),
      chargeableKg: kg,
      note: 'Ramah lingkungan & aman',
    },
    {
      id: `pos-kilat-${city.id}`,
      courierCode: 'POS',
      courierName: 'Pos Indonesia',
      service: 'Pos Reguler Kilat',
      etd: city.zone <= 3 ? '2–4 hari' : '5–8 hari',
      cost: roundThousand(12000 * z * kg),
      chargeableKg: kg,
      note: 'Menjangkau seluruh kecamatan di Indonesia',
    },
  ];

  if (city.zone <= 2) {
    baseRates.push({
      id: `paxel-sameday-${city.id}`,
      courierCode: 'PAXEL',
      courierName: 'Paxel',
      service: 'Paxel Same Day',
      etd: 'Hari yang sama (8–12 jam)',
      cost: roundThousand(28000 * z * kg),
      chargeableKg: kg,
      note: 'Tersedia khusus Pulau Jawa',
    });
  }

  return baseRates.sort((a, b) => a.cost - b.cost);
}

export function generateTrackingNumber(courierCode: ShippingRate['courierCode']): string {
  const prefixMap: Record<ShippingRate['courierCode'], string> = {
    JNE: 'JNE',
    JNT: 'JNT',
    SICEPAT: 'SCP',
    ANTERAJA: 'ANT',
    POS: 'POS',
    PAXEL: 'PXL',
  };
  const randomDigits = Math.floor(1000000 + Math.random() * 9000000);
  return `${prefixMap[courierCode]}-2612-${randomDigits}`;
}
