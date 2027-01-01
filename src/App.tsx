import { useEffect, useState } from 'react';
import {
  Blocks,
  CheckCircle2,
  Cpu,
  Home,
  Layers,
  Minus,
  Play,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Square,
  User,
  X,
  Zap,
} from 'lucide-react';
import { CLIENT_CONFIG } from './config';

type Tab = 'home' | 'versions' | 'mods' | 'profiles' | 'settings';

interface LookedUpPlayer {
  username: string;
  id: string;
  raw_id: string;
}

interface LookedUpServer {
  hostname: string;
  online: boolean;
  playersOnline: number;
  playersMax: number;
  version: string;
  motd: string;
}

interface ManifestMod {
  slug: string;
  name: string;
  category: string;
  version: string;
  filename: string;
  url: string;
  sha1: string;
  size: number;
  enabled: boolean;
}

interface ManifestShader {
  slug: string;
  name: string;
  version: string;
  filename: string;
  url: string;
}

interface ManifestProfile {
  id: string;
  name: string;
  mcVersion: string;
  loader: string;
  mrpack: string;
  modsCount: number;
  shadersCount: number;
  mods: ManifestMod[];
  shaders: ManifestShader[];
}

interface ModrinthHit {
  project_id: string;
  slug: string;
  title: string;
  description: string;
  downloads: number;
  icon_url?: string;
}

async function runWindowAction(action: 'minimize' | 'toggleMaximize' | 'close') {
  try {
    const { getCurrentWindow } = await import('@tauri-apps/api/window');
    const win = getCurrentWindow();
    if (action === 'minimize') await win.minimize();
    if (action === 'toggleMaximize') await win.toggleMaximize();
    if (action === 'close') await win.close();
  } catch {
    // Plain browser preview — ignore native window controls
  }
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [profiles, setProfiles] = useState<ManifestProfile[]>([]);
  const [selectedId, setSelectedId] = useState('26.2-fabric');
  const [profileMods, setProfileMods] = useState<Record<string, ManifestMod[]>>({});
  const [ramGb, setRamGb] = useState(4);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Free live Modrinth search (no API key, no credit card!)
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ModrinthHit[]>([]);
  const [searching, setSearching] = useState(false);

  // Free KeshavMC (NameMC-style) player & server lookup
  const [lookupInput, setLookupInput] = useState('Notch');
  const [lookupPlayer, setLookupPlayer] = useState<LookedUpPlayer | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [previewCape, setPreviewCape] = useState<'none' | 'electric' | 'midnight' | 'obsidian'>('none');
  const [serverInput, setServerInput] = useState('mc.hypixel.net');
  const [serverInfo, setServerInfo] = useState<LookedUpServer | null>(null);
  const [checkingServer, setCheckingServer] = useState(false);

  const toast = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 3500);
  };

  useEffect(() => {
    fetch('/modpack-manifest.json')
      .then((r) => r.json())
      .then((data) => {
        const list: ManifestProfile[] = data.profiles || [];
        setProfiles(list);
        const map: Record<string, ManifestMod[]> = {};
        for (const p of list) map[p.id] = p.mods;
        setProfileMods(map);
        if (list.length > 0 && !list.find((p) => p.id === selectedId)) {
          setSelectedId(list[0].id);
        }
      })
      .catch(() => {
        toast('Could not load modpack-manifest.json');
      });
  }, []);

  const selected = profiles.find((p) => p.id === selectedId) ?? profiles[0];
  const activeMods = selected ? profileMods[selected.id] ?? [] : [];

  const toggleMod = (slug: string) => {
    if (!selected) return;
    setProfileMods((prev) => ({
      ...prev,
      [selected.id]: (prev[selected.id] ?? []).map((m) =>
        m.slug === slug ? { ...m, enabled: !m.enabled } : m
      ),
    }));
  };

  const handleSearchModrinth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !selected) return;
    setSearching(true);
    try {
      const facets = encodeURIComponent(
        JSON.stringify([
          ['project_type:mod'],
          ['categories:fabric'],
          [`versions:${selected.mcVersion}`],
        ])
      );
      const url = `https://api.modrinth.com/v2/search?query=${encodeURIComponent(
        searchQuery.trim()
      )}&facets=${facets}&limit=8`;
      const res = await fetch(url);
      const data = await res.json();
      setSearchResults(data.hits || []);
    } catch {
      toast('Modrinth search failed — check internet connection.');
    } finally {
      setSearching(false);
    }
  };

  const addModFromSearch = (hit: ModrinthHit) => {
    if (!selected) return;
    const exists = activeMods.some((m) => m.slug === hit.slug);
    if (exists) {
      toast(`${hit.title} is already in ${selected.name}!`);
      return;
    }
    const newMod: ManifestMod = {
      slug: hit.slug,
      name: hit.title,
      category: 'Added',
      version: 'latest',
      filename: `${hit.slug}.jar`,
      url: `https://modrinth.com/mod/${hit.slug}`,
      sha1: '',
      size: 0,
      enabled: true,
    };
    setProfileMods((prev) => ({
      ...prev,
      [selected.id]: [newMod, ...(prev[selected.id] ?? [])],
    }));
    toast(`Added ${hit.title} to ${selected.name}!`);
  };

  const handleLookupPlayer = async (e?: React.FormEvent, override?: string) => {
    e?.preventDefault();
    const target = (override ?? lookupInput).trim();
    if (!target) return;
    setLookupInput(target);
    setLookingUp(true);
    try {
      const res = await fetch(`https://playerdb.co/api/player/minecraft/${encodeURIComponent(target)}`);
      const data = await res.json();
      if (!data?.success || !data?.data?.player) {
        setLookupPlayer(null);
        toast(`Player "${target}" not found.`);
        return;
      }
      const p = data.data.player;
      setLookupPlayer({
        username: p.username,
        id: p.id,
        raw_id: p.raw_id || p.id.replace(/-/g, ''),
      });
    } catch {
      toast('Could not reach player lookup API.');
    } finally {
      setLookingUp(false);
    }
  };

  const handleCheckServer = async (e?: React.FormEvent, override?: string) => {
    e?.preventDefault();
    const target = (override ?? serverInput).trim();
    if (!target) return;
    setServerInput(target);
    setCheckingServer(true);
    try {
      const res = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(target)}`);
      const d = await res.json();
      setServerInfo({
        hostname: d.hostname || target,
        online: Boolean(d.online),
        playersOnline: d.players?.online ?? 0,
        playersMax: d.players?.max ?? 0,
        version: d.version || 'n/a',
        motd: Array.isArray(d.motd?.clean) ? d.motd.clean.join('\n') : 'No MOTD returned',
      });
    } catch {
      toast('Could not reach server status API.');
    } finally {
      setCheckingServer(false);
    }
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="h-4 w-4" /> },
    { id: 'versions', label: 'Versions', icon: <Layers className="h-4 w-4" /> },
    { id: 'mods', label: 'Mods', icon: <Blocks className="h-4 w-4" /> },
    { id: 'profiles', label: 'KeshavMC', icon: <Search className="h-4 w-4" /> },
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

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-blue-500/10 px-3 py-1.5 text-xs text-sky-200">
            <User className="h-3.5 w-3.5" />
            <span>No Login Needed</span>
          </div>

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
            <section className="glass-panel relative overflow-hidden rounded-3xl p-8">
              <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl" />
              <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-lg space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-[11px] font-medium text-sky-300">
                    <Zap className="h-3.5 w-3.5" />
                    100% Free Modpack • Zero Azure / Zero Card
                  </div>
                  <h1 className="font-display text-4xl font-bold tracking-tight text-white">
                    Play faster with{' '}
                    <span className="bg-gradient-to-r from-blue-400 to-sky-300 bg-clip-text text-transparent">
                      {CLIENT_CONFIG.brandName}
                    </span>
                  </h1>
                  <p className="text-sm leading-relaxed text-slate-300/85">
                    Verified Fabric FPS mods, Iris shaders (Complementary, BSL,
                    MakeUp), clean HUD, and live Modrinth mod search built in.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={() =>
                        toast(
                          `Ready: ${selected?.mrpack ?? 'modpack'} (${activeMods.filter((m) => m.enabled).length} mods)`
                        )
                      }
                      className="play-btn flex cursor-pointer items-center gap-2.5 rounded-xl px-7 py-3 text-sm font-semibold text-white"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      {selected ? `OPEN ${selected.name.toUpperCase()}` : 'LOADING...'}
                    </button>
                    <button
                      onClick={() => setTab('mods')}
                      className="cursor-pointer rounded-xl border border-slate-600/50 bg-white/5 px-4 py-3 text-xs font-medium text-slate-200 transition hover:border-sky-400/40 hover:bg-white/10"
                    >
                      Browse & Add Mods
                    </button>
                  </div>
                </div>

                <div className="relative hidden md:flex">
                  <img
                    src="/logo-hero.png"
                    alt="Keshav Client Emblem"
                    className="h-52 w-52 object-contain drop-shadow-[0_0_40px_rgba(37,99,235,0.55)]"
                  />
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Selected Pack</span>
                  <Layers className="h-4 w-4 text-sky-400" />
                </div>
                <p className="font-display mt-2 text-lg font-semibold text-white">
                  {selected?.name ?? 'Loading...'}
                </p>
                <p className="font-mono-tech mt-1 text-[11px] text-sky-300/80">
                  {selected?.modsCount ?? 0} mods • {selected?.shadersCount ?? 0} shaders
                </p>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Shaders Included</span>
                  <Sparkles className="h-4 w-4 text-sky-400" />
                </div>
                <p className="font-display mt-2 text-lg font-semibold text-white">
                  Iris + 3 Packs
                </p>
                <p className="font-mono-tech mt-1 text-[11px] text-slate-400">
                  Complementary • BSL • MakeUp
                </p>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Auth & Cost</span>
                  <ShieldCheck className="h-4 w-4 text-sky-400" />
                </div>
                <p className="font-display mt-2 text-lg font-semibold text-white">
                  $0 Forever
                </p>
                <p className="font-mono-tech mt-1 text-[11px] text-slate-400">
                  Uses your own MC launcher
                </p>
              </div>
            </section>
          </div>
        )}

        {tab === 'versions' && (
          <div className="mx-auto max-w-5xl space-y-4">
            <h2 className="font-display text-xl font-bold text-white">
              Verified Keshav Client Modpacks
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {profiles.map((p) => {
                const isSelected = p.id === selectedId;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`glass-card flex cursor-pointer flex-col justify-between gap-3 rounded-2xl p-5 text-left ${
                      isSelected ? '!border-sky-400/70 !bg-blue-600/15' : ''
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-display text-base font-semibold text-white">
                        {p.name}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="h-5 w-5 text-sky-400" />
                      )}
                    </div>
                    <p className="font-mono-tech text-[11px] text-sky-300">
                      {p.modsCount} mods • {p.shadersCount} shaders
                    </p>
                    <p className="text-[11px] text-slate-400">{p.mrpack}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'mods' && (
          <div className="mx-auto max-w-5xl space-y-5">
            {/* Free Live Modrinth Search Bar */}
            <form
              onSubmit={handleSearchModrinth}
              className="glass-panel flex items-center gap-3 rounded-2xl p-3"
            >
              <Search className="ml-2 h-4 w-4 text-sky-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search free Modrinth mods for ${selected?.name ?? 'Fabric'}... (e.g. Replay Mod, Axiom, Voice Chat)`}
                className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={searching}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
              >
                {searching ? 'Searching...' : 'Search'}
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                    Modrinth Results (100% Free)
                  </h3>
                  <button
                    onClick={() => setSearchResults([])}
                    className="cursor-pointer text-[11px] text-slate-400 hover:text-white"
                  >
                    Clear
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {searchResults.map((hit) => (
                    <div
                      key={hit.project_id}
                      className="glass-card flex items-start justify-between gap-3 rounded-2xl p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {hit.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                          {hit.description}
                        </p>
                      </div>
                      <button
                        onClick={() => addModFromSearch(hit)}
                        className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-sky-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-sky-300 transition hover:bg-sky-500/30"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <h2 className="font-display text-xl font-bold text-white">
              {selected?.name ?? 'Profile'} Mods (
              {activeMods.filter((m) => m.enabled).length} enabled)
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activeMods.map((mod) => (
                <div
                  key={mod.slug}
                  className="glass-card flex items-center justify-between gap-4 rounded-2xl p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-white">
                        {mod.name}
                      </span>
                      <span className="font-mono-tech shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300">
                        {mod.category}
                      </span>
                    </div>
                    <p className="font-mono-tech mt-0.5 truncate text-[11px] text-slate-400">
                      {mod.version}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleMod(mod.slug)}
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

        {tab === 'profiles' && (
          <div className="mx-auto max-w-5xl space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                KeshavMC — Profiles &amp; Server Lookup
              </h2>
              <p className="text-xs text-slate-400">
                Free NameMC-style lookup powered by PlayerDB, VZGE 3D Renders &amp; MCSrvStat.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="glass-card space-y-4 rounded-2xl p-5">
                <form onSubmit={handleLookupPlayer} className="flex gap-2">
                  <input
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder="Minecraft username..."
                    className="flex-1 rounded-xl border border-slate-700/60 bg-[#060c1b] px-3.5 py-2 text-xs text-white outline-none focus:border-sky-400/50"
                  />
                  <button
                    type="submit"
                    disabled={lookingUp}
                    className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
                  >
                    {lookingUp ? '...' : 'Lookup'}
                  </button>
                </form>

                {lookupPlayer ? (
                  <div className="flex gap-4 rounded-xl border border-slate-700/40 bg-[#050b18]/80 p-4">
                    <div className="relative flex h-44 w-28 shrink-0 items-center justify-center rounded-lg bg-[#081229]">
                      <img
                        src={`https://vzge.me/full/384/${lookupPlayer.raw_id}`}
                        alt={lookupPlayer.username}
                        className="h-36 object-contain"
                      />
                      {previewCape !== 'none' && (
                        <div
                          className="absolute right-1.5 bottom-1.5 flex h-12 w-8 items-center justify-center rounded border border-white/25 text-[10px] font-bold text-white shadow-lg"
                          style={{
                            background:
                              previewCape === 'electric'
                                ? 'linear-gradient(160deg,#2563eb,#06b6d4)'
                                : previewCape === 'midnight'
                                ? 'linear-gradient(160deg,#050914,#1d4ed8 65%,#38bdf8)'
                                : 'linear-gradient(160deg,#020617,#0f172a 60%,#1e3a8a)',
                          }}
                        >
                          {previewCape === 'midnight' ? '✦' : 'K'}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={`https://vzge.me/face/64/${lookupPlayer.raw_id}`}
                          alt=""
                          className="h-8 w-8 rounded-md border border-sky-400/30"
                        />
                        <div className="truncate font-display text-base font-bold text-white">
                          {lookupPlayer.username}
                        </div>
                      </div>
                      <div className="rounded-lg bg-[#070f22] px-2.5 py-1.5 font-mono-tech text-[10px] text-sky-200 break-all">
                        {lookupPlayer.id}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(['none', 'electric', 'midnight', 'obsidian'] as const).map((c) => (
                          <button
                            key={c}
                            onClick={() => setPreviewCape(c)}
                            className={`cursor-pointer rounded-md border px-2 py-1 text-[10px] font-semibold capitalize transition ${
                              previewCape === c
                                ? 'border-sky-400/60 bg-blue-600/30 text-white'
                                : 'border-slate-700/60 bg-white/5 text-slate-400 hover:text-white'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(lookupPlayer.id);
                          toast('Copied UUID!');
                        }}
                        className="cursor-pointer rounded-lg border border-sky-400/30 bg-blue-500/10 px-3 py-1.5 text-[11px] font-semibold text-sky-300 transition hover:bg-blue-500/20"
                      >
                        Copy UUID
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Search any Minecraft username to view their skin, UUID &amp; preview Keshav HD capes.
                  </p>
                )}
              </div>

              <div className="glass-card space-y-4 rounded-2xl p-5">
                <form onSubmit={handleCheckServer} className="flex gap-2">
                  <input
                    value={serverInput}
                    onChange={(e) => setServerInput(e.target.value)}
                    placeholder="Server IP (e.g. mc.hypixel.net)..."
                    className="flex-1 rounded-xl border border-slate-700/60 bg-[#060c1b] px-3.5 py-2 text-xs text-white outline-none focus:border-sky-400/50"
                  />
                  <button
                    type="submit"
                    disabled={checkingServer}
                    className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
                  >
                    {checkingServer ? '...' : 'Check'}
                  </button>
                </form>

                {serverInfo ? (
                  <div className="space-y-3 rounded-xl border border-slate-700/40 bg-[#050b18]/80 p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-bold text-white">
                        {serverInfo.hostname}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          serverInfo.online
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-red-500/15 text-red-300'
                        }`}
                      >
                        {serverInfo.online ? 'ONLINE' : 'OFFLINE'}
                      </span>
                    </div>
                    <pre className="rounded-lg bg-[#070f22] p-2.5 font-mono-tech text-[10px] whitespace-pre-wrap text-slate-300">
                      {serverInfo.motd}
                    </pre>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-[#070f22] p-2 text-center">
                        <div className="font-bold text-white">
                          {serverInfo.playersOnline} / {serverInfo.playersMax}
                        </div>
                        <div className="text-[10px] text-slate-400">Players</div>
                      </div>
                      <div className="rounded-lg bg-[#070f22] p-2 text-center">
                        <div className="truncate font-bold text-white">
                          {serverInfo.version}
                        </div>
                        <div className="text-[10px] text-slate-400">Version</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Check live online status, player count &amp; MOTD for any Minecraft server.
                  </p>
                )}
              </div>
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
                  Recommended RAM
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
                4 GB – 6 GB is ideal with Iris shaders enabled.
              </p>
            </div>

            <div className="glass-card space-y-2 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Cpu className="h-4 w-4 text-sky-400" />
                Zero-Card / Zero-Azure Mode
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Keshav Client ships as verified Modrinth <code className="text-sky-300">.mrpack</code>{' '}
                archives—import them into Prism Launcher, Modrinth App, or
                OneClient and sign in safely using the launcher you already own.
              </p>
            </div>
          </div>
        )}
      </main>

      {statusMsg && (
        <div className="fixed right-6 bottom-6 rounded-xl border border-sky-400/35 bg-[#09152e]/95 px-4 py-3 text-xs text-sky-200 shadow-2xl backdrop-blur-xl">
          {statusMsg}
        </div>
      )}
    </div>
  );
}
