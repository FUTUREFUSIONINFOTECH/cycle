import React from 'react';
import { Lock, Maximize2, Minimize2, Signal, Wifi, BatteryFull } from 'lucide-react';

interface DesktopMonitorFrameProps {
  url: string;
  label: string;
  expanded: boolean;
  onToggleExpand: () => void;
  compact?: boolean;
  children: React.ReactNode;
}

/**
 * Medium-sized realistic desktop monitor frame for CycleHub web interfaces.
 * Designed so the bezel, viewport, and stand sit comfortably inside standard laptop screens.
 */
export function DesktopMonitorFrame({
  url,
  label,
  expanded,
  onToggleExpand,
  compact = false,
  children,
}: DesktopMonitorFrameProps) {
  if (expanded) {
    return (
      <div className="w-full h-[calc(100vh-76px)] rounded-xl overflow-hidden border border-[var(--ch-border)] bg-[var(--ch-canvas)] flex flex-col shadow-lg">
        <div className="h-9 px-3 bg-[var(--ch-surface)] border-b border-[var(--ch-border)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400/90" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[var(--ch-surface-2)] text-[11px] text-[var(--ch-text-muted)] truncate font-mono-num">
              <Lock className="w-2.5 h-2.5 shrink-0" />
              <span className="truncate">{url}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleExpand}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium text-[var(--ch-text)] hover:bg-[var(--ch-surface-2)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Monitor Frame</span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overflow-x-hidden frame-scroll bg-[var(--ch-canvas)]">{children}</div>
      </div>
    );
  }

  return (
    <div className={`w-full mx-auto flex flex-col items-center ${compact ? 'max-w-[740px]' : 'max-w-[1040px]'}`}>
      {/* Monitor Outer Bezel */}
      <div className="w-full rounded-[20px] bg-[#1a1d20] p-[11px] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] ring-1 ring-white/10">
        {/* Top Webcam Dot */}
        <div className="flex items-center justify-center pb-[6px]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#3a4046] ring-1 ring-white/10" />
        </div>

        {/* Screen Inner Canvas */}
        <div
          className={`w-full rounded-[10px] overflow-hidden bg-[var(--ch-canvas)] flex flex-col border border-black/30 ${
            compact ? 'h-[520px]' : 'h-[580px] sm:h-[600px]'
          }`}
        >
          {/* Subtle Browser Window Bar */}
          <div className="h-8 px-3 bg-[var(--ch-surface)] border-b border-[var(--ch-border)] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400/85" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/85" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/85" />
            </div>
            <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-md bg-[var(--ch-surface-2)] text-[10px] text-[var(--ch-text-muted)] max-w-[60%] truncate font-mono-num">
              <Lock className="w-2.5 h-2.5 shrink-0 opacity-70" />
              <span className="truncate">{url}</span>
            </div>
            <button
              type="button"
              onClick={onToggleExpand}
              className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium text-[var(--ch-text-muted)] hover:text-[var(--ch-text)] hover:bg-[var(--ch-surface-2)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Expand to full view"
            >
              <Maximize2 className="w-3 h-3" />
              <span className="hidden sm:inline">Expand</span>
            </button>
          </div>

          {/* Scrollable Web Viewport */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden frame-scroll bg-[var(--ch-canvas)]">{children}</div>
        </div>

        {/* Monitor Bottom Chin */}
        <div className="h-6 flex items-center justify-center">
          <span className="text-[10px] font-medium tracking-[0.18em] text-[#8c949c]">{label.toUpperCase()}</span>
        </div>
      </div>

      {/* Realistic Brushed Stand Neck & Base */}
      <div className="w-24 h-7 bg-gradient-to-b from-[#2b3035] to-[#c7cdd3] dark:from-[#1f2428] dark:to-[#3f464d] shadow-inner" />
      <div className="w-56 h-2.5 rounded-full bg-gradient-to-b from-[#d5dbe0] to-[#98a1a8] dark:from-[#4a525a] dark:to-[#22272b] shadow-md" />
    </div>
  );
}

interface MobilePhoneFrameProps {
  children: React.ReactNode;
  compact?: boolean;
}

/**
 * Sleek mobile-friendly smartphone frame.
 * On actual small mobile viewports (<640px), renders cleanly full-width without cramped outer bezels.
 */
export function MobilePhoneFrame({ children, compact = false }: MobilePhoneFrameProps) {
  return (
    <div className="w-full flex flex-col items-center">
      {/* Real mobile screens get full native touch viewport */}
      <div className="sm:hidden w-full h-[calc(100vh-116px)] rounded-2xl overflow-hidden border border-[var(--ch-border)] bg-[var(--ch-canvas)] flex flex-col shadow-lg">
        <div className="flex-1 overflow-hidden flex flex-col">{children}</div>
      </div>

      {/* Tablet & Desktop display realistic smartphone frame */}
      <div
        className={`hidden sm:flex flex-col rounded-[42px] bg-[#181b1f] p-[11px] shadow-[0_28px_65px_-20px_rgba(0,0,0,0.5)] ring-1 ring-white/15 ${
          compact ? 'w-[320px] h-[600px]' : 'w-[366px] h-[680px]'
        }`}
      >
        <div className="relative flex-1 rounded-[32px] overflow-hidden bg-[var(--ch-canvas)] flex flex-col border border-black/30">
          {/* Status Bar + Dynamic Notch */}
          <div className="h-9 px-5 bg-[var(--ch-surface)] flex items-center justify-between text-[11px] font-semibold text-[var(--ch-text)] shrink-0 relative z-20">
            <span className="font-mono-num">9:41</span>
            <span className="absolute left-1/2 -translate-x-1/2 top-2 w-20 h-[20px] rounded-full bg-[#181b1f]" />
            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <BatteryFull className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* App Viewport */}
          <div className="flex-1 overflow-hidden flex flex-col relative">{children}</div>

          {/* Home Gesture Indicator */}
          <div className="h-4 bg-[var(--ch-surface)] flex items-center justify-center shrink-0">
            <span className="w-28 h-1 rounded-full bg-[var(--ch-text)]/25" />
          </div>
        </div>
      </div>
    </div>
  );
}
