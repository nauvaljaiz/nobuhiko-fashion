import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Package, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { INDONESIAN_CITIES, STORE_ORIGIN } from '../data/seedCatalog';
import { calculateCartSummary, formatRupiah } from '../utils/cartAndOrder';
import { calculateChargeableKg, calculateShippingRates, getCityById } from '../utils/shipping';

export function ShippingCalculatorView() {
  const {
    cart,
    profile,
    setSelectedCourierFromCalc,
    setIsCheckoutOpen,
    setActiveView,
  } = useStore();

  const cartSummary = calculateCartSummary(cart);
  const [destinationCityId, setDestinationCityId] = useState(profile.pii.cityId || 'jakarta-selatan');
  const [weightGrams, setWeightGrams] = useState(
    cartSummary.totalWeightGrams > 0 ? cartSummary.totalWeightGrams : 450
  );
  const [chosenRateId, setChosenRateId] = useState<string | null>(null);

  const rates = useMemo(
    () => calculateShippingRates(destinationCityId, weightGrams, cartSummary.subtotal),
    [destinationCityId, weightGrams, cartSummary.subtotal]
  );

  const destinationCity = getCityById(destinationCityId);
  const chargeableKg = calculateChargeableKg(weightGrams);

  const handleUseCourier = (rateId: string) => {
    setChosenRateId(rateId);
    setSelectedCourierFromCalc({ cityId: destinationCityId, rateId });
    if (cart.length > 0) {
      setIsCheckoutOpen(true);
    } else {
      setActiveView('catalog');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-medium text-[#A63F5B]">Pilihan Ekspedisi Indonesia</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D2226] tracking-tight">
          Cek Ongkos Kirim Otomatis
        </h1>
        <p className="text-sm sm:text-base text-[#6E5D63] leading-relaxed">
          Hitung estimasi tarif pengiriman langsung dari {STORE_ORIGIN.warehouse} ke seluruh
          Indonesia menggunakan JNE, J&amp;T Express, SiCepat, AnterAja, Pos Indonesia, hingga Paxel.
        </p>
      </div>

      {/* Calculator Input Bar */}
      <div className="bg-white border border-[#EFE0E4] rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
        <div className="md:col-span-4 space-y-2">
          <label htmlFor="origin-city" className="block text-xs font-semibold text-[#2D2226]">
            Asal Pengiriman
          </label>
          <input
            id="origin-city"
            type="text"
            readOnly
            value={STORE_ORIGIN.city}
            className="w-full px-4 py-2.5 text-sm bg-[#FDF2F4] border border-[#EFE0E4] rounded-xl text-[#6E5D63]"
          />
        </div>

        <div className="md:col-span-4 space-y-2">
          <label htmlFor="dest-city" className="block text-xs font-semibold text-[#2D2226]">
            Kota / Kabupaten Tujuan
          </label>
          <select
            id="dest-city"
            value={destinationCityId}
            onChange={(e) => setDestinationCityId(e.target.value)}
            className="w-full px-4 py-2.5 text-sm bg-white border border-[#EFE0E4] rounded-xl text-[#2D2226] focus:outline-none focus:border-[#A63F5B]"
          >
            {INDONESIAN_CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}, {city.province}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4 space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="weight-grams" className="block text-xs font-semibold text-[#2D2226]">
              Berat Paket (gram)
            </label>
            {cartSummary.totalWeightGrams > 0 && (
              <button
                type="button"
                onClick={() => setWeightGrams(cartSummary.totalWeightGrams)}
                className="text-xs font-medium text-[#A63F5B] hover:underline cursor-pointer"
              >
                Pakai keranjang ({cartSummary.totalWeightGrams}g)
              </button>
            )}
          </div>
          <input
            id="weight-grams"
            type="number"
            min={100}
            max={20000}
            step={50}
            value={weightGrams}
            onChange={(e) => setWeightGrams(Math.max(100, Number(e.target.value) || 100))}
            className="w-full px-4 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#EFE0E4] rounded-xl text-[#2D2226] focus:outline-none focus:border-[#A63F5B]"
          />
        </div>
      </div>

      {/* Summary line */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-[#6E5D63]">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-[#A63F5B]" aria-hidden="true" />
          <span>
            Rute <strong className="text-[#2D2226]">Bandung</strong> ke{' '}
            <strong className="text-[#2D2226]">
              {destinationCity?.name}, {destinationCity?.province}
            </strong>{' '}
            · Berat terhitung <strong className="font-mono text-[#2D2226]">{chargeableKg} kg</strong>{' '}
            (toleransi +300g)
          </span>
        </div>
        <span className="text-xs">Menampilkan {rates.length} layanan ekspedisi aktif</span>
      </div>

      {/* Multi-courier comparison table */}
      <div className="bg-white border border-[#EFE0E4] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFE0E4] bg-[#FDF2F4]/70 text-xs font-semibold text-[#6E5D63]">
                <th className="py-3.5 px-6">Ekspedisi &amp; Layanan</th>
                <th className="py-3.5 px-4">Estimasi Tiba</th>
                <th className="py-3.5 px-4">Keterangan</th>
                <th className="py-3.5 px-4 text-right">Tarif Ongkir</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4E6EA] text-sm">
              {rates.map((rate) => {
                const isSelected = chosenRateId === rate.id;
                return (
                  <tr key={rate.id} className="hover:bg-[#FFFBF9] transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#FDF2F4] flex items-center justify-center text-[#A63F5B] shrink-0">
                          <Truck className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-semibold text-[#2D2226]">{rate.courierName}</p>
                          <p className="text-xs text-[#6E5D63]">{rate.service}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-[#2D2226] whitespace-nowrap">{rate.etd}</td>
                    <td className="py-4 px-4 text-xs text-[#6E5D63]">{rate.note}</td>
                    <td className="py-4 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                      {rate.cost === 0 ? (
                        <span className="text-[#3E6B53]">GRATIS</span>
                      ) : (
                        <span className="text-[#2D2226]">{formatRupiah(rate.cost)}</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => handleUseCourier(rate.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#A63F5B] bg-[#FDF2F4] hover:bg-[#A63F5B] hover:text-white rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Dipilih</span>
                          </>
                        ) : (
                          <>
                            <span>{cart.length > 0 ? 'Gunakan & Bayar' : 'Pilih Kurir'}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
