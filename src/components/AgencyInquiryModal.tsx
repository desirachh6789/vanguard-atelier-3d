import { type FormEvent, useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Globe,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react';

interface AgencyInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeConfigSummary: string;
}

const MARKETS = [
  'USA',
  'Canada',
  'UAE',
  'Australia',
  'New Zealand',
  'India / Export',
] as const;

const CATALOG_SIZES = [
  '1–10 Hero Pieces',
  '11–50 Collection SKUs',
  '50–200+ Full Trade Catalog',
  'Bespoke Contract / Hospitality',
] as const;

const WHATSAPP_NUMBER = '917009708305';
const WHATSAPP_DISPLAY = '+91 70097 08305';
const AGENCY_EMAIL = 'desirachh@gmail.com';

export function AgencyInquiryModal({
  isOpen,
  onClose,
  activeConfigSummary,
}: AgencyInquiryModalProps) {
  const [brandName, setBrandName] = useState('');
  const [market, setMarket] = useState<(typeof MARKETS)[number]>('USA');
  const [catalogSize, setCatalogSize] = useState<(typeof CATALOG_SIZES)[number]>('11–50 Collection SKUs');
  const [projectGoal, setProjectGoal] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const composedMessage = [
    `Hello RadhaVrind AI & Digital Solutions,`,
    ``,
    `We are interested in a custom 3D Architectural Showroom for our furniture brand.`,
    `• Brand Name: ${brandName || '[Not specified]'}`,
    `• Primary Market: ${market}`,
    `• Catalog Size: ${catalogSize}`,
    `• Project Goal: ${projectGoal || 'Interactive 3D Material Configurator & B2B Trade Estimator'}`,
    `• Demo Benchmark Config: ${activeConfigSummary}`,
  ].join('\n');

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(composedMessage)}`;
  const mailtoHref = `mailto:${AGENCY_EMAIL}?subject=${encodeURIComponent(
    `Custom 3D Showroom Inquiry — ${brandName || market}`
  )}&body=${encodeURIComponent(composedMessage)}`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="agency-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#c8a96e]/35 bg-[#0f0f13] p-6 shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-8"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 rounded-full border border-white/10 bg-white/5 p-2 text-[#9c9488] transition hover:border-white/25 hover:text-[#f4f1ea]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c8a96e]/35 bg-[#c8a96e]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[#e2cb9c]">
            <Sparkles className="h-3 w-3" />
            Architected by RadhaVrind AI &amp; Digital Solutions
          </span>
          <h2
            id="agency-modal-title"
            className="mt-3 font-serif text-3xl font-medium text-[#f4f1ea] sm:text-4xl"
          >
            Request a Custom 3D Showroom for Your Brand
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9c9488]">
            Launch an interactive WebGL showroom tailored to your exact furniture SKUs, fabric
            libraries, and export pricing logic for buyers across the USA, Canada, UAE, Australia,
            and New Zealand.
          </p>
        </div>

        {/* Direct Pre-Wired Contact Strip */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-left transition hover:border-emerald-400/60 hover:bg-emerald-500/15"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                <MessageCircle className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                  Direct WhatsApp
                </p>
                <p className="text-sm font-semibold text-[#f4f1ea]">{WHATSAPP_DISPLAY}</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-emerald-300" />
          </a>

          <a
            href={mailtoHref}
            className="flex items-center justify-between rounded-2xl border border-[#c8a96e]/30 bg-[#c8a96e]/10 px-4 py-3 text-left transition hover:border-[#c8a96e]/60 hover:bg-[#c8a96e]/15"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c8a96e]/20 text-[#e2cb9c]">
                <Mail className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#e2cb9c]">
                  Direct Email
                </p>
                <p className="text-sm font-semibold text-[#f4f1ea]">{AGENCY_EMAIL}</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[#e2cb9c]" />
          </a>
        </div>

        {/* Form or Confirmation State */}
        {submitted ? (
          <div className="mt-6 rounded-2xl border border-[#c8a96e]/35 bg-[#15151a] p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
              <div>
                <h3 className="font-serif text-2xl text-[#f4f1ea]">
                  Brief Prepared for {brandName || 'Your Brand'}
                </h3>
                <p className="mt-1 text-sm text-[#9c9488]">
                  Choose your preferred instant dispatch channel below to send your pre-formatted
                  project specification directly to RadhaVrind AI &amp; Digital Solutions.
                </p>
              </div>
            </div>

            <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-white/10 bg-black/45 p-4 font-mono text-xs leading-relaxed text-[#d6d0c4]">
              {composedMessage}
            </pre>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#052e16] transition hover:bg-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
                Send via WhatsApp
              </a>
              <a
                href={mailtoHref}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c8a96e] to-[#e2cb9c] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090b] transition hover:brightness-105"
              >
                <Mail className="h-4 w-4" />
                Send via Email
              </a>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="rounded-xl border border-white/15 px-4 py-3 text-xs font-medium text-[#d6d0c4] transition hover:bg-white/5"
              >
                Edit Brief
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="brand-name"
                  className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#9c9488]"
                >
                  <Building2 className="h-3 w-3 text-[#c8a96e]" />
                  Brand / Studio / Export House Name
                </label>
                <input
                  id="brand-name"
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Atelier Forma / Heritage Exports"
                  className="w-full rounded-xl border border-white/12 bg-[#16161b] px-3.5 py-2.5 text-sm text-[#f4f1ea] placeholder-[#6c665d] outline-none transition focus:border-[#c8a96e]"
                />
              </div>

              <div>
                <label
                  htmlFor="country-market"
                  className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#9c9488]"
                >
                  <Globe className="h-3 w-3 text-[#c8a96e]" />
                  Primary Country / Market
                </label>
                <select
                  id="country-market"
                  value={market}
                  onChange={(e) => setMarket(e.target.value as (typeof MARKETS)[number])}
                  className="w-full rounded-xl border border-white/12 bg-[#16161b] px-3.5 py-2.5 text-sm text-[#f4f1ea] outline-none transition focus:border-[#c8a96e]"
                >
                  {MARKETS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-[#9c9488]">
                Target Catalog Size
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CATALOG_SIZES.map((size) => {
                  const active = catalogSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setCatalogSize(size)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                        active
                          ? 'border-[#c8a96e] bg-[#c8a96e]/15 text-[#f4f1ea]'
                          : 'border-white/10 bg-[#16161b] text-[#9c9488] hover:border-white/25'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="project-goal"
                className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-[#9c9488]"
              >
                Project Goal &amp; Integration Target
              </label>
              <textarea
                id="project-goal"
                rows={3}
                value={projectGoal}
                onChange={(e) => setProjectGoal(e.target.value)}
                placeholder="e.g. Embed 3D leather & walnut configurators on our Shopify Plus store and enable container-level quotes for US & UAE trade buyers..."
                className="w-full rounded-xl border border-white/12 bg-[#16161b] px-3.5 py-2.5 text-sm text-[#f4f1ea] placeholder-[#6c665d] outline-none transition focus:border-[#c8a96e]"
              />
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-[10px] text-[#9c9488]">
                Includes bespoke WebGL modeling, PBR swatches &amp; B2B quote wiring.
              </p>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c8a96e] to-[#e2cb9c] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090b] shadow-lg transition hover:brightness-105"
              >
                <Send className="h-3.5 w-3.5" />
                Prepare &amp; Dispatch Brief
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
