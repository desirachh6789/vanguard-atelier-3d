import { useState } from 'react';
import {
  CAMERA_PRESETS,
  METAL_OPTIONS,
  TIMBER_OPTIONS,
  UPHOLSTERY_OPTIONS,
  type CameraPresetId,
  type MetalId,
  type MetalOption,
  type TimberId,
  type TimberOption,
  type UpholsteryId,
  type UpholsteryOption,
} from '../data/materials';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Orbit,
  Ruler,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

interface ConfiguratorHUDProps {
  selectedUpholstery: UpholsteryOption;
  selectedTimber: TimberOption;
  selectedMetal: MetalOption;
  onSelectUpholstery: (id: UpholsteryId) => void;
  onSelectTimber: (id: TimberId) => void;
  onSelectMetal: (id: MetalId) => void;
  activePreset: CameraPresetId;
  onSelectPreset: (id: CameraPresetId) => void;
  autoOrbit: boolean;
  onToggleAutoOrbit: () => void;
  showHotspots: boolean;
  onToggleHotspots: () => void;
  onScrollToTrade: () => void;
}

export function ConfiguratorHUD({
  selectedUpholstery,
  selectedTimber,
  selectedMetal,
  onSelectUpholstery,
  onSelectTimber,
  onSelectMetal,
  activePreset,
  onSelectPreset,
  autoOrbit,
  onToggleAutoOrbit,
  showHotspots,
  onToggleHotspots,
  onScrollToTrade,
}: ConfiguratorHUDProps) {
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  return (
    <>
      {/* FLOATING GLASSMORPHIC MATERIAL CONFIGURATOR PANEL (RIGHT SIDE DESKTOP, COLLAPSIBLE BOTTOM MOBILE) */}
      <aside
        aria-label="Live Material & Finish Configurator"
        className="pointer-events-auto absolute bottom-20 left-3 right-3 z-30 md:bottom-auto md:left-auto md:right-6 md:top-24 md:w-[356px]"
      >
        <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0d0d11]/78 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
          {/* Header / Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMobilePanelOpen((v) => !v)}
            className="flex w-full items-center justify-between border-b border-white/10 px-4 py-3 text-left md:cursor-default"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#c8a96e]/35 bg-[#c8a96e]/12 text-[#c8a96e]">
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#c8a96e]">
                  Live Bespoke Atelier
                </p>
                <p className="text-xs font-medium text-[#f4f1ea]">
                  {selectedUpholstery.shortName} · {selectedTimber.shortName}
                </p>
              </div>
            </div>
            <span className="text-[#9c9488] md:hidden">
              {mobilePanelOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </span>
          </button>

          {/* Configurator Controls Body */}
          <div
            className={`${
              mobilePanelOpen ? 'max-h-[55vh] opacity-100' : 'max-h-0 opacity-0 md:max-h-[68vh] md:opacity-100'
            } overflow-y-auto transition-all duration-300`}
          >
            <div className="space-y-4 p-4">
              {/* 1. UPHOLSTERY FINISH */}
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9c9488]">
                    01 · Upholstery Finish
                  </span>
                  <span className="font-mono text-[10px] text-[#c8a96e]">
                    {selectedUpholstery.martindale}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[#f4f1ea]">
                  {selectedUpholstery.name}
                </p>
                <p className="text-[11px] text-[#9c9488]">
                  {selectedUpholstery.origin} — {selectedUpholstery.composition}
                </p>

                <div className="mt-2.5 grid grid-cols-4 gap-2">
                  {UPHOLSTERY_OPTIONS.map((opt) => {
                    const active = opt.id === selectedUpholstery.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectUpholstery(opt.id)}
                        title={opt.name}
                        className={`group relative flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                          active
                            ? 'border-[#c8a96e] bg-[#c8a96e]/12 shadow-[0_0_16px_rgba(200,169,110,0.22)]'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                        }`}
                      >
                        <span
                          className="relative flex h-8 w-full items-center justify-center rounded-lg border border-white/15 shadow-inner"
                          style={{ backgroundColor: opt.swatchColor }}
                        >
                          {active && (
                            <Check className="h-3.5 w-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]" />
                          )}
                        </span>
                        <span className="mt-1.5 line-clamp-1 text-[10px] font-medium text-[#e5dfd3]">
                          {opt.shortName.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="h-px bg-white/10" />

              {/* 2. TIMBER SHELL & FRAME */}
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9c9488]">
                    02 · Timber Cradle Shell
                  </span>
                  <span className="font-mono text-[10px] text-[#c8a96e]">FSC / 7–9% MC</span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[#f4f1ea]">{selectedTimber.name}</p>
                <p className="text-[11px] text-[#9c9488]">{selectedTimber.finishSpec}</p>

                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {TIMBER_OPTIONS.map((opt) => {
                    const active = opt.id === selectedTimber.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectTimber(opt.id)}
                        title={opt.name}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all ${
                          active
                            ? 'border-[#c8a96e] bg-[#c8a96e]/12'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                        }`}
                      >
                        <span
                          className="h-5 w-5 shrink-0 rounded-full border border-white/20"
                          style={{
                            background: `linear-gradient(135deg, ${opt.swatchColor}, ${opt.grainHex})`,
                          }}
                        />
                        <span className="truncate text-[11px] font-medium text-[#f4f1ea]">
                          {opt.shortName.split(' ')[1] ?? opt.shortName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="h-px bg-white/10" />

              {/* 3. METAL ACCENT HARDWARE */}
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9c9488]">
                    03 · Metal Accent Hardware
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[#f4f1ea]">{selectedMetal.name}</p>
                <p className="text-[11px] text-[#9c9488]">{selectedMetal.finishSpec}</p>

                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {METAL_OPTIONS.map((opt) => {
                    const active = opt.id === selectedMetal.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectMetal(opt.id)}
                        title={opt.name}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all ${
                          active
                            ? 'border-[#c8a96e] bg-[#c8a96e]/12'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                        }`}
                      >
                        <span
                          className="h-5 w-5 shrink-0 rounded-full border border-white/25 shadow-inner"
                          style={{ backgroundColor: opt.swatchColor }}
                        />
                        <span className="truncate text-[11px] font-medium text-[#f4f1ea]">
                          {opt.shortName.split(' ')[1] ?? opt.shortName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action CTA into Trade Estimator */}
              <button
                type="button"
                onClick={onScrollToTrade}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c8a96e] to-[#dfC594] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090b] shadow-lg transition hover:brightness-105"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Calculate FOB / CIF Trade Quote
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* BOTTOM CINEMATIC CAMERA PRESETS & STUDIO CONTROLS BAR */}
      <div className="pointer-events-auto absolute bottom-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 md:bottom-6 md:left-6 md:right-auto">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/12 bg-[#0d0d11]/82 p-1.5 shadow-2xl backdrop-blur-2xl">
          <span className="hidden items-center gap-1.5 px-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9c9488] sm:inline-flex">
            <Camera className="h-3 w-3 text-[#c8a96e]" />
            Angles
          </span>
          {CAMERA_PRESETS.map((preset) => {
            const isActive = preset.id === activePreset;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                title={preset.subtitle}
                className={`rounded-xl px-3 py-1.5 text-[11px] font-medium transition-all ${
                  isActive
                    ? 'bg-[#c8a96e] text-[#09090b] shadow-[0_0_18px_rgba(200,169,110,0.4)]'
                    : 'text-[#d6d0c4] hover:bg-white/10 hover:text-[#f4f1ea]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}

          <div className="mx-0.5 h-5 w-px bg-white/12" />

          <button
            type="button"
            onClick={onToggleAutoOrbit}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-all ${
              autoOrbit
                ? 'border border-[#c8a96e]/60 bg-[#c8a96e]/18 text-[#e2cb9c]'
                : 'text-[#d6d0c4] hover:bg-white/10'
            }`}
          >
            <Orbit className={`h-3.5 w-3.5 ${autoOrbit ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
            <span className="hidden sm:inline">Auto-Orbit</span>
          </button>

          <button
            type="button"
            onClick={onToggleHotspots}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-all ${
              showHotspots
                ? 'border border-[#c8a96e]/60 bg-[#c8a96e]/18 text-[#e2cb9c]'
                : 'text-[#d6d0c4] hover:bg-white/10'
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Spec Pins</span>
          </button>
        </div>
      </div>
    </>
  );
}
