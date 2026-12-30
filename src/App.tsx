import { useState } from 'react';
import {
  Blocks,
  CheckCircle2,
  Cpu,
  Home,
  Layers,
  Minus,
  Play,
  Settings,
  ShieldCheck,
  Square,
  User,
  X,
  Zap,
} from 'lucide-react';
import {
  CLIENT_CONFIG,
  DEFAULT_MODS,
  DEFAULT_VERSIONS,
  type ModEntry,
} from './config';

type Tab = 'home' | 'versions' | 'mods' | 'settings';

async function runWindowAction(action: 'minimize' | 'toggleMaximize' | 'close') {
  try {
    const { getCurrentWindow } = await import('@tauri-apps/api/window');
    const win = getCurrentWindow();
    if (action === 'minimize') await win.minimize();
    if (action === 'toggleMaximize') await win.toggleMaximize();
    if (action === 'close') await win.close();
  } catch {
    // Running inside plain Vite browser preview — ignore window controls
  }
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [selectedId, setSelectedId] = useState(DEFAULT_VERSIONS[0].id);
  const [mods, setMods] = useState<ModEntry[]>(DEFAULT_MODS);
  const [ramGb, setRamGb] = useState(4);
  const [azureId, setAzureId] = useState(CLIENT_CONFIG.azureClientId);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const selected =
    DEFAULT_VERSIONS.find((v) => v.id === selectedId) ?? DEFAULT_VERSIONS[0];

  const handlePlay = () => {
    setStatusMsg(
      `Preview mode: ready to launch ${selected.name} (${ramGb} GB RAM). Plug in Azure OAuth next!`
    );
    window.setTimeout(() => setStatusMsg(null), 4000);
  };

  const toggleMod = (id: string) => {
    setMods((prev) =>
      prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m))
    );
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="h-4 w-4" /> },
    { id: 'versions', label: 'Versions', icon: <Layers className="h-4 w-4" /> },
    { id: 'mods', label: 'Mods', icon: <Blocks className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="aura-bg flex h-screen w-screen flex-col overflow-hidden text-slate-100 select-none">
      {/* Custom Frameless Titlebar */}
      <header
        data-tauri-drag-region
        className="flex h-14 shrink-0 items-center justify-between border-b border-sky-400/12 bg-[#040812]/80 px-5 backdrop-blur-xl"
      >
        <div className="flex items-center gap-3" data-tauri-drag-region>
          <img
            src="/logo-icon.png"
            alt="K Logo"
            className="h-7 w-7 object-contain drop-shadow-[0_0_10px_rgba(56,189,248,0.5)]"
          />
          <span className="font-display text-sm font-bold tracking-[0.14em] text-white uppercase">
            {CLIENT_CONFIG.brandName}
          </span>
          <span className="font-mono-tech rounded-full border border-sky-400/25 bg-blue-500/10 px-2 py-0.5 text-[10px] text-sky-300">
            {CLIENT_CONFIG.version}
          </span>
        </div>

        {/* Center Navigation Pills */}
        <nav className="flex items-center gap-1 rounded-xl border border-slate-700/40 bg-[#081022]/80 p-1">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-blue-600/90 text-white shadow-[0_0_16px_rgba(37,99,235,0.45)]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Account & Window Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('settings')}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-sky-400/20 bg-blue-500/10 px-3 py-1.5 text-xs text-sky-200 transition hover:bg-blue-500/20"
            title="Microsoft Sign-In (configure Azure Client ID in Settings)"
          >
            <User className="h-3.5 w-3.5" />
            <span>{azureId ? 'Sign In' : 'Dev Mode'}</span>
          </button>

          <div className="ml-2 flex items-center gap-1 border-l border-slate-700/50 pl-2">
            <button
              onClick={() => runWindowAction('minimize')}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => runWindowAction('toggleMaximize')}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <Square className="h-3 w-3" />
            </button>
            <button
              onClick={() => runWindowAction('close')}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-red-500/80 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        {tab === 'home' && (
          <div className="mx-auto flex h-full max-w-5xl flex-col justify-between gap-6">
            {/* Hero Banner Card */}
            <section className="glass-panel relative overflow-hidden rounded-3xl p-8">
              <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl" />
              <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-lg space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-[11px] font-medium text-sky-300">
                    <Zap className="h-3.5 w-3.5" />
                    Built with Rust + Tauri • Instant CSS Hot Reload
                  </div>
                  <h1 className="font-display text-4xl font-bold tracking-tight text-white">
                    Play faster with{' '}
                    <span className="bg-gradient-to-r from-blue-400 to-sky-300 bg-clip-text text-transparent">
                      {CLIENT_CONFIG.brandName}
                    </span>
                  </h1>
                  <p className="text-sm leading-relaxed text-slate-300/85">
                    {CLIENT_CONFIG.tagline}. Clean electric-blue interface,
                    Fabric mod profiles, and Discord Rich Presence ready out of
                    the box.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={handlePlay}
                      className="play-btn flex cursor-pointer items-center gap-2.5 rounded-xl px-7 py-3 text-sm font-semibold text-white"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      PLAY {selected.name.toUpperCase()}
                    </button>
                    <button
                      onClick={() => setTab('versions')}
                      className="cursor-pointer rounded-xl border border-slate-600/50 bg-white/5 px-4 py-3 text-xs font-medium text-slate-200 transition hover:border-sky-400/40 hover:bg-white/10"
                    >
                      Switch Version
                    </button>
                  </div>
                </div>

                {/* Fusion B Hero Emblem */}
                <div className="relative hidden md:flex">
                  <img
                    src="/logo-hero.png"
                    alt="K Client Emblem"
                    className="h-52 w-52 object-contain drop-shadow-[0_0_40px_rgba(37,99,235,0.55)]"
                  />
                </div>
              </div>
            </section>

            {/* Quick Status Row */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Selected Profile</span>
                  <Layers className="h-4 w-4 text-sky-400" />
                </div>
                <p className="font-display mt-2 text-lg font-semibold text-white">
                  {selected.name}
                </p>
                <p className="font-mono-tech mt-1 text-[11px] text-sky-300/80">
                  {selected.loader} • {selected.modsCount} mods
                </p>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Allocated RAM</span>
                  <Cpu className="h-4 w-4 text-sky-400" />
                </div>
                <p className="font-display mt-2 text-lg font-semibold text-white">
                  {ramGb}.0 GB
                </p>
                <p className="font-mono-tech mt-1 text-[11px] text-slate-400">
                  Adjust anytime in Settings
                </p>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Microsoft Auth</span>
                  <ShieldCheck className="h-4 w-4 text-sky-400" />
                </div>
                <p className="font-display mt-2 text-lg font-semibold text-white">
                  {azureId ? 'Client ID Set' : 'Awaiting Azure ID'}
                </p>
                <p className="font-mono-tech mt-1 text-[11px] text-slate-400">
                  {azureId ? 'Ready for OAuth flow' : 'One-line config in Settings'}
                </p>
              </div>
            </section>
          </div>
        )}

        {tab === 'versions' && (
          <div className="mx-auto max-w-5xl space-y-4">
            <h2 className="font-display text-xl font-bold text-white">
              Minecraft Profiles
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {DEFAULT_VERSIONS.map((v) => {
                const isSelected = v.id === selectedId;
                return (
                  <button
                    key={v.id}
                    onClick={() => setSelectedId(v.id)}
                    className={`glass-card flex cursor-pointer items-center justify-between rounded-2xl p-5 text-left ${
                      isSelected ? '!border-sky-400/70 !bg-blue-600/15' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-semibold text-white">
                          {v.name}
                        </span>
                        <span className="font-mono-tech rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] text-sky-300">
                          {v.tag}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {v.loader} • {v.modsCount} bundled mods • {v.lastPlayed}
                      </p>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="h-5 w-5 text-sky-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'mods' && (
          <div className="mx-auto max-w-5xl space-y-4">
            <h2 className="font-display text-xl font-bold text-white">
              Bundled Mods ({mods.filter((m) => m.enabled).length} enabled)
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {mods.map((mod) => (
                <div
                  key={mod.id}
                  className="glass-card flex items-start justify-between gap-4 rounded-2xl p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">
                        {mod.name}
                      </span>
                      <span className="font-mono-tech rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300">
                        {mod.category}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {mod.description}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleMod(mod.id)}
                    className={`h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition ${
                      mod.enabled ? 'bg-blue-600' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        mod.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="mx-auto max-w-3xl space-y-5">
            <h2 className="font-display text-xl font-bold text-white">
              Launcher Settings
            </h2>

            <div className="glass-card space-y-3 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-white">
                  Allocated Memory (RAM)
                </label>
                <span className="font-mono-tech text-sm font-semibold text-sky-300">
                  {ramGb} GB
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                step={1}
                value={ramGb}
                onChange={(e) => setRamGb(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
              <p className="text-xs text-slate-400">
                4 GB – 6 GB is ideal for most Fabric mod profiles.
              </p>
            </div>

            <div className="glass-card space-y-3 rounded-2xl p-5">
              <label className="text-sm font-semibold text-white">
                Azure / Microsoft Application (Client) ID
              </label>
              <input
                type="text"
                value={azureId}
                onChange={(e) => setAzureId(e.target.value)}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                className="font-mono-tech w-full rounded-xl border border-slate-700/70 bg-[#050a18] px-3.5 py-2.5 text-xs text-sky-200 placeholder:text-slate-600 focus:border-sky-400/60 focus:outline-none"
              />
              <p className="text-xs text-slate-400">
                Free from Azure Portal (no credit card needed). Never add a
                client secret inside a desktop app—use Device Code / PKCE.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Toast Notification */}
      {statusMsg && (
        <div className="fixed right-6 bottom-6 rounded-xl border border-sky-400/35 bg-[#09152e]/95 px-4 py-3 text-xs text-sky-200 shadow-2xl backdrop-blur-xl">
          {statusMsg}
        </div>
      )}
    </div>
  );
}
