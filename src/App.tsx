import { useMemo, useState } from 'react';
import {
  METAL_OPTIONS,
  TIMBER_OPTIONS,
  UPHOLSTERY_OPTIONS,
  type CameraPresetId,
  type MetalId,
  type TimberId,
  type UpholsteryId,
} from './data/materials';
import { Scene3D } from './components/Scene3D';
import { ConfiguratorHUD } from './components/ConfiguratorHUD';
import { TradeEstimator } from './components/TradeEstimator';
import { AgencyInquiryModal } from './components/AgencyInquiryModal';
import { ArrowDown, ArrowUpRight, Mail, MessageCircle, Sparkles } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export function App() {
  const [upholsteryId, setUpholsteryId] = useState<UpholsteryId>('cognac-leather');
  const [timberId, setTimberId] = useState<TimberId>('black-walnut');
  const [metalId, setMetalId] = useState<MetalId>('champagne-brass');
  const [activePreset, setActivePreset] = useState<CameraPresetId>('hero-editorial');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [agencyModalOpen, setAgencyModalOpen] = useState(false);

  const selectedUpholstery = useMemo(
    () => UPHOLSTERY_OPTIONS.find((u) => u.id === upholsteryId) ?? UPHOLSTERY_OPTIONS[0],
    [upholsteryId]
  );

  const selectedTimber = useMemo(
    () => TIMBER_OPTIONS.find((t) => t.id === timberId) ?? TIMBER_OPTIONS[0],
    [timberId]
  );

  const selectedMetal = useMemo(
    () => METAL_OPTIONS.find((m) => m.id === metalId) ?? METAL_OPTIONS[0],
    [metalId]
  );

  const handleSelectPreset = (id: CameraPresetId) => {
    setActivePreset(id);
    setPresetTrigger((n) => n + 1);
  };

  const scrollToTrade = () => {
    document.getElementById('trade-estimator')?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeConfigSummary = `${selectedUpholstery.name} · ${selectedTimber.name} · ${selectedMetal.name}`;

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f1ea]">
      {/* TOP ARCHITECTURAL HEADER */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/8 bg-[#09090b]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c8a96e]/40 bg-gradient-to-br from-[#c8a96e]/20 to-transparent font-serif text-lg font-semibold text-[#e2cb9c]">
              V
            </div>
            <div>
              <p className="font-serif text-base font-semibold tracking-[0.12em] text-[#f4f1ea] sm:text-lg">
                VANGUARD ATELIER
              </p>
              <p className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-[#9c9488] sm:block">
                Bespoke Architectural Furniture · Global Trade Showroom
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={scrollToTrade}
              className="hidden rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#d6d0c4] transition hover:border-white/25 hover:text-[#f4f1ea] md:inline-flex"
            >
              Trade &amp; Container Quote
            </button>
            <button
              type="button"
              onClick={() => setAgencyModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8a96e]/45 bg-[#c8a96e]/15 px-3.5 py-2 text-xs font-medium text-[#e2cb9c] transition hover:bg-[#c8a96e] hover:text-[#09090b]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Custom 3D Showroom</span>
              <span className="sm:hidden">Inquire</span>
            </button>
          </div>
        </div>
      </header>

      {/* FULL-BLEED 100VH 3D CINEMATIC HERO STAGE */}
      <main>
        <section
          aria-label="3D Architectural Luxury Furniture Stage"
          className="relative h-screen min-h-[680px] w-full overflow-hidden"
        >
          {/* Interactive WebGL 3D Canvas */}
          <Scene3D
            upholstery={selectedUpholstery}
            timber={selectedTimber}
            metal={selectedMetal}
            activePreset={activePreset}
            presetTrigger={presetTrigger}
            autoOrbit={autoOrbit}
            showHotspots={showHotspots}
            onUserCameraInteract={() => {
              if (autoOrbit) setAutoOrbit(false);
            }}
          />

          {/* Top-Left Editorial Title Overlay (pointer-events-none to preserve 3D orbit drag) */}
          <div className="pointer-events-none absolute left-4 top-20 z-20 max-w-md sm:left-6 sm:top-24">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c8a96e]/30 bg-[#09090b]/65 px-3 py-1 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c8a96e]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e2cb9c]">
                Vanguard Atelier — Bespoke Architectural Furniture
              </span>
            </div>
            <h1 className="mt-3 font-serif text-3xl font-normal leading-[1.06] tracking-tight text-[#f4f1ea] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-5xl">
              The Sovereign Lounge Ensemble
            </h1>
            <p className="mt-2 hidden max-w-sm text-xs leading-relaxed text-[#d6d0c4]/85 drop-shadow sm:block sm:text-sm">
              7-ply molded timber shell, sculpted multi-density upholstery, and honed Roman
              travertine pedestal. Drag to orbit, pinch to zoom, or toggle engineering pins.
            </p>
          </div>

          {/* Floating Glassmorphic Material Configurator + Bottom Camera Presets */}
          <ConfiguratorHUD
            selectedUpholstery={selectedUpholstery}
            selectedTimber={selectedTimber}
            selectedMetal={selectedMetal}
            onSelectUpholstery={setUpholsteryId}
            onSelectTimber={setTimberId}
            onSelectMetal={setMetalId}
            activePreset={activePreset}
            onSelectPreset={handleSelectPreset}
            autoOrbit={autoOrbit}
            onToggleAutoOrbit={() => setAutoOrbit((v) => !v)}
            showHotspots={showHotspots}
            onToggleHotspots={() => setShowHotspots((v) => !v)}
            onScrollToTrade={scrollToTrade}
          />

          {/* Subtle Scroll-to-Trade Hint (Desktop Bottom Right) */}
          <button
            type="button"
            onClick={scrollToTrade}
            className="absolute bottom-6 right-6 z-20 hidden items-center gap-2 rounded-full border border-white/12 bg-[#0d0d11]/75 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#d6d0c4] backdrop-blur-xl transition hover:border-[#c8a96e]/50 hover:text-[#e2cb9c] lg:inline-flex"
          >
            Export &amp; Trade Specs
            <ArrowDown className="h-3.5 w-3.5 text-[#c8a96e]" />
          </button>
        </section>

        {/* B2B EXPORT & TRADE SPECIFICATION SECTION */}
        <TradeEstimator
          upholstery={selectedUpholstery}
          timber={selectedTimber}
          metal={selectedMetal}
          onOpenAgencyModal={() => setAgencyModalOpen(true)}
        />
      </main>

      {/* POWERED BY FOOTER & AGENCY CTA */}
      <footer className="border-t border-white/10 bg-[#060608] px-4 py-14 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-8 rounded-3xl border border-[#c8a96e]/25 bg-gradient-to-br from-[#141318] via-[#0e0e12] to-[#0a0a0d] p-7 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#c8a96e]">
                Architected by RadhaVrind AI &amp; Digital Solutions
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#f4f1ea] sm:text-4xl">
                Turn Your Physical Catalog Into a Global 3D Trade Showroom
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9c9488]">
                Serving luxury furniture brands, architectural interior studios, and export houses
                across the USA, Canada, UAE, Australia, New Zealand, and India.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#d6d0c4]">
                <a
                  href="https://wa.me/917009708305"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-emerald-300 transition hover:text-emerald-200"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp: +91 70097 08305
                </a>
                <span className="text-white/20">|</span>
                <a
                  href="mailto:desirachh@gmail.com"
                  className="inline-flex items-center gap-1.5 font-mono text-[#e2cb9c] transition hover:text-[#f4f1ea]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  desirachh@gmail.com
                </a>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => setAgencyModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#c8a96e] to-[#e2cb9c] px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090b] shadow-[0_12px_36px_rgba(200,169,110,0.28)] transition hover:brightness-105"
              >
                Request a Custom 3D Showroom for Your Brand
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/8 pt-6 text-xs text-[#726b62] sm:flex-row">
            <p>
              © {CURRENT_YEAR} VANGUARD ATELIER — Bespoke Architectural Furniture.
              Interactive Demo Showcase.
            </p>
            <p className="font-mono text-[11px] text-[#9c9488]">
              Architected by RadhaVrind AI &amp; Digital Solutions
            </p>
          </div>
        </div>
      </footer>

      {/* AGENCY INQUIRY MODAL */}
      <AgencyInquiryModal
        isOpen={agencyModalOpen}
        onClose={() => setAgencyModalOpen(false)}
        activeConfigSummary={activeConfigSummary}
      />
    </div>
  );
}

export default App;
