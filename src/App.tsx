import { useState } from 'react';
import { Columns2, Globe, Monitor, ShieldCheck, Smartphone, Store } from 'lucide-react';
import { CycleHubProvider, useCycleHub } from './context/CycleHubContext';
import { getTranslations } from './data/i18n';
import { WorkspaceView } from './types/cyclehub';
import { AppBrandLogo } from './components/shared/AppBrandLogo';
import { DesktopMonitorFrame, MobilePhoneFrame } from './components/shared/DeviceFrames';
import { FutureFusionBadge } from './components/shared/FutureFusionBrand';
import { ThemePicker } from './components/shared/ThemePicker';
import { CustomerWebsite } from './components/customer/CustomerWebsite';
import { CustomerMobileApp } from './components/mobile/CustomerMobileApp';
import { SuperAdminPortal } from './components/admin/SuperAdminPortal';
import { SellerPosPortal } from './components/seller/SellerPosPortal';

function CycleHubWorkspace() {
  const { language, setLanguage, toast } = useCycleHub();
  const t = getTranslations(language);

  const [view, setView] = useState<WorkspaceView>('website');
  const [expanded, setExpanded] = useState(false);

  const tabs: { id: WorkspaceView; label: string; icon: typeof Monitor }[] = [
    { id: 'website', label: t.views.website, icon: Monitor },
    { id: 'mobile', label: t.views.mobile, icon: Smartphone },
    { id: 'admin', label: t.views.admin, icon: ShieldCheck },
    { id: 'seller', label: t.views.seller, icon: Store },
    { id: 'dual', label: t.views.dual, icon: Columns2 },
  ];

  return (
    <div className="min-h-screen bg-[var(--ch-stage)] text-[var(--ch-text)] flex flex-col">
      {/* Studio Workspace Control Bar */}
      <header className="sticky top-0 z-40 h-16 px-4 sm:px-6 bg-[var(--ch-surface)]/95 backdrop-blur border-b border-[var(--ch-border)] flex items-center justify-between gap-4">
        {/* Brand Logo & Wordmark */}
        <AppBrandLogo variant="compact" className="whitespace-nowrap shrink-0" />

        {/* Interface Mode Switcher */}
        <nav className="flex items-center gap-1 p-1 rounded-xl bg-[var(--ch-surface-2)] border border-[var(--ch-border)] overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] shadow-sm'
                    : 'text-[var(--ch-text-muted)] hover:text-[var(--ch-text)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className={tab.id === 'dual' ? 'hidden md:inline' : ''}>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Theme Studio + EN/TA Switch */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs font-semibold text-[var(--ch-text)] hover:bg-[var(--ch-surface-2)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Switch Language (English / Tamil)"
          >
            <Globe className="w-3.5 h-3.5 opacity-75" />
            <span>{language === 'en' ? 'தமிழ்' : 'EN'}</span>
          </button>
          <ThemePicker />
        </div>
      </header>

      {/* Main Stage hosting Medium Monitor Frame & Mobile Frame */}
      <main className={`flex-1 flex flex-col items-center justify-center ${expanded && view !== 'mobile' && view !== 'dual' ? 'p-2 sm:p-3' : 'px-3 sm:px-6 py-5 sm:py-7'}`}>
        {view === 'website' && (
          <DesktopMonitorFrame
            url="https://cyclehub.in"
            label="CYCLE Customer Marketplace"
            expanded={expanded}
            onToggleExpand={() => setExpanded((v) => !v)}
          >
            <CustomerWebsite />
          </DesktopMonitorFrame>
        )}

        {view === 'mobile' && (
          <MobilePhoneFrame>
            <CustomerMobileApp />
          </MobilePhoneFrame>
        )}

        {view === 'admin' && (
          <DesktopMonitorFrame
            url="https://admin.cyclehub.in"
            label="CYCLE Super Admin Portal"
            expanded={expanded}
            onToggleExpand={() => setExpanded((v) => !v)}
          >
            <SuperAdminPortal />
          </DesktopMonitorFrame>
        )}

        {view === 'seller' && (
          <DesktopMonitorFrame
            url="https://pos.cyclehub.in"
            label="CYCLE Seller & POS"
            expanded={expanded}
            onToggleExpand={() => setExpanded((v) => !v)}
          >
            <SellerPosPortal />
          </DesktopMonitorFrame>
        )}

        {view === 'dual' && (
          <div className="w-full max-w-[1220px] grid grid-cols-1 xl:grid-cols-12 gap-6 items-center justify-items-center">
            <div className="w-full xl:col-span-8">
              <DesktopMonitorFrame
                url="https://cyclehub.in"
                label="CYCLE Web"
                compact
                expanded={false}
                onToggleExpand={() => {
                  setView('website');
                  setExpanded(true);
                }}
              >
                <CustomerWebsite />
              </DesktopMonitorFrame>
            </div>
            <div className="w-full xl:col-span-4 flex justify-center">
              <MobilePhoneFrame compact>
                <CustomerMobileApp />
              </MobilePhoneFrame>
            </div>
          </div>
        )}
      </main>

      {/* Main Demo Footer with Future Fusion Info Tech Logo & Clickable Contact Links */}
      <footer className="bg-[var(--ch-surface)] border-t border-[var(--ch-border)] px-4 sm:px-6 py-3.5 mt-auto">
        <div className="max-w-[1220px] mx-auto">
          <FutureFusionBadge variant="footer" />
        </div>
      </footer>

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[var(--ch-text)] text-[var(--ch-surface)] text-xs font-semibold shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <CycleHubProvider>
      <CycleHubWorkspace />
    </CycleHubProvider>
  );
}
