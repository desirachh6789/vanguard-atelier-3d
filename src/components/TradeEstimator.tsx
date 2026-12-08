import { useState } from 'react';
import {
  BASE_ENSEMBLE_FOB_USD,
  CURRENCIES,
  ORDER_TIERS,
  type CurrencyCode,
  type MetalOption,
  type OrderTierId,
  type TimberOption,
  type UpholsteryOption,
} from '../data/materials';
import {
  Anchor,
  Box,
  Check,
  Code2,
  Copy,
  Eye,
  Globe2,
  PackageCheck,
  Ship,
  TrendingDown,
} from 'lucide-react';

interface TradeEstimatorProps {
  upholstery: UpholsteryOption;
  timber: TimberOption;
  metal: MetalOption;
  onOpenAgencyModal: () => void;
}

const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'CAD', 'AED', 'AUD', 'NZD'];

function formatMoney(amount: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency];
  return `${cfg.symbol}${Math.round(amount).toLocaleString('en-US')}`;
}

export function TradeEstimator({
  upholstery,
  timber,
  metal,
  onOpenAgencyModal,
}: TradeEstimatorProps) {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [tierId, setTierId] = useState<OrderTierId>('boutique');
  const [copiedSpec, setCopiedSpec] = useState(false);

  const selectedTier = ORDER_TIERS.find((t) => t.id === tierId) ?? ORDER_TIERS[1];
  const currencyCfg = CURRENCIES[currency];

  const listUnitFobUsd =
    BASE_ENSEMBLE_FOB_USD +
    upholstery.unitUpchargeUsd +
    timber.unitUpchargeUsd +
    metal.unitUpchargeUsd;

  const discountedUnitFobUsd = listUnitFobUsd * (1 - selectedTier.discountRate);
  const unitFobLocal = discountedUnitFobUsd * currencyCfg.rateFromUsd;
  const totalFobLocal = unitFobLocal * selectedTier.units;
  const totalCifLocal = totalFobLocal * currencyCfg.cifFreightMultiplier;
  const totalCbm = (selectedTier.units * 1.52).toFixed(2);
  const volumeSavingsLocal =
    listUnitFobUsd * selectedTier.discountRate * selectedTier.units * currencyCfg.rateFromUsd;

  const handleCopySpec = () => {
    const summary = [
      'VANGUARD ATELIER — B2B EXPORT SPECIFICATION QUOTE',
      `Configuration: ${upholstery.name} / ${timber.name} / ${metal.name}`,
      `Order Tier: ${selectedTier.label} (${selectedTier.units} ${selectedTier.units === 1 ? 'Unit' : 'Units'})`,
      `Unit FOB: ${formatMoney(unitFobLocal, currency)} ${currency}`,
      `Total FOB: ${formatMoney(totalFobLocal, currency)} ${currency}`,
      `Est. CIF (${currencyCfg.destinationPort}): ${formatMoney(totalCifLocal, currency)} ${currency}`,
      `Logistics: ${selectedTier.containerShare} (${totalCbm} CBM) | ${selectedTier.leadTimeWeeks}`,
      `Timber Compliance: ${timber.kilnSpec}`,
    ].join('\n');

    navigator.clipboard?.writeText(summary);
    setCopiedSpec(true);
    setTimeout(() => setCopiedSpec(false), 2400);
  };

  return (
    <section
      id="trade-estimator"
      className="relative border-t border-white/10 bg-[#09090b] px-4 py-20 sm:px-6 lg:px-10"
    >
      {/* Subtle architectural ambient glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c8a96e]/40 to-transparent" />

      <div className="mx-auto max-w-7xl space-y-20">
        {/* SECTION HEADER + CURRENCY SWITCHER */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#c8a96e]">
              B2B Export & Trade Specification Desk
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal tracking-tight text-[#f4f1ea] sm:text-5xl">
              Live Trade Quote &amp; Container Estimator
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9c9488] sm:text-base">
              Real-time FOB and CIF landed pricing synchronized to your bespoke 3D material
              configuration across our primary export corridors.
            </p>
          </div>

          {/* Currency Switcher */}
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9c9488]">
              <Globe2 className="h-3.5 w-3.5 text-[#c8a96e]" />
              Destination Market &amp; Currency
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-white/12 bg-[#121216] p-1.5">
              {CURRENCY_ORDER.map((code) => {
                const active = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`rounded-xl px-3.5 py-2 font-mono text-xs font-medium transition-all ${
                      active
                        ? 'bg-[#c8a96e] text-[#09090b] shadow-md'
                        : 'text-[#9c9488] hover:bg-white/5 hover:text-[#f4f1ea]'
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ORDER TIER SELECTOR + LIVE QUOTE BREAKDOWN */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 7 Cols: Tier Selection + Active Spec Matrix */}
          <div className="space-y-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {ORDER_TIERS.map((tier) => {
                const active = tier.id === tierId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setTierId(tier.id)}
                    className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? 'border-[#c8a96e] bg-gradient-to-b from-[#c8a96e]/16 to-[#121216] shadow-[0_0_30px_rgba(200,169,110,0.12)]'
                        : 'border-white/10 bg-[#111115] hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#c8a96e]">
                          {tier.units} {tier.units === 1 ? 'Unit' : 'Units'}
                        </span>
                        {tier.discountRate > 0 && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                            -{Math.round(tier.discountRate * 100)}% Trade
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-serif text-xl font-medium text-[#f4f1ea]">
                        {tier.label}
                      </h3>
                      <p className="mt-1 text-xs text-[#9c9488]">{tier.badge}</p>
                    </div>
                    <p className="mt-4 border-t border-white/10 pt-3 font-mono text-[11px] text-[#d6d0c4]">
                      {tier.leadTimeWeeks}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active 3D Material Specification Card */}
            <div className="rounded-2xl border border-white/10 bg-[#111115] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9c9488]">
                    Synchronized 3D Bill of Materials
                  </span>
                  <h3 className="mt-1 font-serif text-2xl text-[#f4f1ea]">
                    Atelier Ensemble — Chair, Ottoman &amp; Travertine Pedestal
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCopySpec}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-mono text-[11px] text-[#f4f1ea] transition hover:border-[#c8a96e]/50 hover:text-[#e2cb9c]"
                >
                  {copiedSpec ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Spec Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#c8a96e]" />
                      Copy Trade Spec
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/8 bg-black/30 p-3.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/25"
                      style={{ backgroundColor: upholstery.swatchColor }}
                    />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#9c9488]">
                      Upholstery
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-[#f4f1ea]">{upholstery.name}</p>
                  <p className="mt-1 text-xs text-[#9c9488]">{upholstery.origin}</p>
                  <p className="mt-2 font-mono text-[11px] text-[#c8a96e]">
                    +{formatMoney(upholstery.unitUpchargeUsd * currencyCfg.rateFromUsd, currency)} / unit
                  </p>
                </div>

                <div className="rounded-xl border border-white/8 bg-black/30 p-3.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/25"
                      style={{ backgroundColor: timber.swatchColor }}
                    />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#9c9488]">
                      Timber Shell
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-[#f4f1ea]">{timber.name}</p>
                  <p className="mt-1 text-xs text-[#9c9488]">{timber.kilnSpec}</p>
                  <p className="mt-2 font-mono text-[11px] text-[#c8a96e]">
                    +{formatMoney(timber.unitUpchargeUsd * currencyCfg.rateFromUsd, currency)} / unit
                  </p>
                </div>

                <div className="rounded-xl border border-white/8 bg-black/30 p-3.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/25"
                      style={{ backgroundColor: metal.swatchColor }}
                    />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#9c9488]">
                      Hardware
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-[#f4f1ea]">{metal.name}</p>
                  <p className="mt-1 text-xs text-[#9c9488]">{metal.finishSpec}</p>
                  <p className="mt-2 font-mono text-[11px] text-[#c8a96e]">
                    +{formatMoney(metal.unitUpchargeUsd * currencyCfg.rateFromUsd, currency)} / unit
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 text-xs text-[#9c9488] sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Box className="h-4 w-4 shrink-0 text-[#c8a96e]" />
                  <span>{selectedTier.containerShare}</span>
                </div>
                <div className="flex items-center gap-2">
                  <PackageCheck className="h-4 w-4 shrink-0 text-[#c8a96e]" />
                  <span>{selectedTier.packagingSpec}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Financial & Export Freight Summary */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#c8a96e]/30 bg-gradient-to-b from-[#161519] to-[#0f0f13] p-6 shadow-2xl lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#c8a96e]">
                  Export Valuation ({currency})
                </span>
                <span className="rounded-full border border-[#c8a96e]/30 bg-[#c8a96e]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#e2cb9c]">
                  {currencyCfg.market}
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs text-[#9c9488]">Net Unit Price (FOB Origin)</p>
                    <p className="font-mono text-[11px] text-[#9c9488]">
                      Base + Selected Finishes {selectedTier.discountRate > 0 ? `(Tier Discount Applied)` : ''}
                    </p>
                  </div>
                  <p className="font-serif text-3xl font-medium text-[#f4f1ea]">
                    {formatMoney(unitFobLocal, currency)}
                  </p>
                </div>

                <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs text-[#9c9488]">
                      Total Order FOB ({selectedTier.units}{' '}
                      {selectedTier.units === 1 ? 'Ensemble' : 'Ensembles'})
                    </p>
                    <p className="font-mono text-[11px] text-[#9c9488]">
                      Volume Total · {totalCbm} CBM
                    </p>
                  </div>
                  <p className="font-serif text-3xl font-semibold text-[#c8a96e]">
                    {formatMoney(totalFobLocal, currency)}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/35 p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f4f1ea]">
                      <Ship className="h-3.5 w-3.5 text-[#c8a96e]" />
                      Estimated Landed CIF
                    </span>
                    <span className="font-mono text-lg font-semibold text-[#f4f1ea]">
                      {formatMoney(totalCifLocal, currency)}
                    </span>
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] text-[#9c9488]">
                    <Anchor className="h-3 w-3 text-[#c8a96e]" />
                    Port: {currencyCfg.destinationPort} (Ocean Freight + Marine Insurance)
                  </p>
                </div>

                {volumeSavingsLocal > 0 && (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
                    <span>Trade Volume Tier Savings</span>
                    <span className="font-mono font-semibold">
                      -{formatMoney(volumeSavingsLocal, currency)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={onOpenAgencyModal}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c8a96e] to-[#e2cb9c] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090b] shadow-[0_10px_30px_rgba(200,169,110,0.28)] transition hover:brightness-105"
              >
                Request a Custom 3D Showroom for Your Brand
              </button>
              <p className="text-center font-mono text-[10px] text-[#9c9488]">
                Want this exact 3D configurator + trade calculator wired to your SKU catalog?
              </p>
            </div>
          </div>
        </div>

        {/* WHY 3D SHOWROOMS REPLACE PHYSICAL SAMPLING (B2B VALUE CARDS) */}
        <div className="pt-4">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#c8a96e]">
                Commercial ROI for Export Houses &amp; Studios
              </p>
              <h3 className="mt-2 font-serif text-3xl text-[#f4f1ea] sm:text-4xl">
                Why 3D Showrooms Replace Physical Sampling
              </h3>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#9c9488] sm:text-sm">
              Engineered specifically for furniture manufacturers, luxury wholesalers, and interior
              architects selling across North America, UAE, and ANZ.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <article className="group rounded-2xl border border-white/10 bg-[#111115] p-6 transition hover:border-[#c8a96e]/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c8a96e]/30 bg-[#c8a96e]/10 text-[#c8a96e]">
                <TrendingDown className="h-5 w-5" />
              </div>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#c8a96e]">
                01 · Freight &amp; Prototype Savings
              </p>
              <h4 className="mt-1.5 font-serif text-2xl text-[#f4f1ea]">
                Cut International Sample Shipping Costs by up to 70%
              </h4>
              <p className="mt-3 text-sm leading-relaxed text-[#9c9488]">
                Eliminate repeated air-freighting of bulky crates between factories and overseas
                showrooms in Los Angeles, Toronto, Dubai, or Sydney just to approve leather, veneer,
                and metal pairings.
              </p>
            </article>

            <article className="group rounded-2xl border border-white/10 bg-[#111115] p-6 transition hover:border-[#c8a96e]/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c8a96e]/30 bg-[#c8a96e]/10 text-[#c8a96e]">
                <Eye className="h-5 w-5" />
              </div>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#c8a96e]">
                02 · Rapid Spec Approval
              </p>
              <h4 className="mt-1.5 font-serif text-2xl text-[#f4f1ea]">
                360-Degree Material Sign-Off for Overseas Buyers
              </h4>
              <p className="mt-3 text-sm leading-relaxed text-[#9c9488]">
                Hospitality procurement teams and interior studios inspect physically based PBR
                sheen, stitch geometry, joinery angles, and dual Imperial/Metric dimensions live in
                one browser link.
              </p>
            </article>

            <article className="group rounded-2xl border border-white/10 bg-[#111115] p-6 transition hover:border-[#c8a96e]/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c8a96e]/30 bg-[#c8a96e]/10 text-[#c8a96e]">
                <Code2 className="h-5 w-5" />
              </div>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#c8a96e]">
                03 · Zero-Friction Deployment
              </p>
              <h4 className="mt-1.5 font-serif text-2xl text-[#f4f1ea]">
                Embeddable on Any Shopify or Custom Website
              </h4>
              <p className="mt-3 text-sm leading-relaxed text-[#9c9488]">
                Built as a lightweight, self-contained WebGL component that embeds cleanly into
                Shopify Plus, Next.js, Webflow, or private B2B dealer portals with sub-second edge
                load times.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
