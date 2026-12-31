// Plug in your Azure App Registration Client ID here once approved.
// Never put a client secret in a desktop launcher!
export const CLIENT_CONFIG = {
  brandName: 'Keshav Client',
  tagline: 'Next-gen Minecraft performance & cosmetics launcher',
  version: '0.1.0-alpha',
  azureClientId: '', // e.g. 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'
  discordInvite: 'https://discord.gg/',
  accentHex: '#2563EB',
};

export interface VersionProfile {
  id: string;
  name: string;
  mcVersion: string;
  loader: string;
  tag: string;
  modsCount: number;
  lastPlayed: string;
}

export const DEFAULT_VERSIONS: VersionProfile[] = [
  {
    id: '26.2-fabric',
    name: '26.2 Fabric',
    mcVersion: '26.2',
    loader: 'Fabric',
    tag: 'Recommended',
    modsCount: 18,
    lastPlayed: 'Ready to launch',
  },
  {
    id: '26.3-fabric',
    name: '26.3 Fabric',
    mcVersion: '26.3',
    loader: 'Fabric',
    tag: 'Latest',
    modsCount: 14,
    lastPlayed: 'Ready to launch',
  },
  {
    id: '1.21.11-fabric',
    name: '1.21.11 Fabric',
    mcVersion: '1.21.11',
    loader: 'Fabric',
    tag: 'Stable',
    modsCount: 22,
    lastPlayed: 'Ready to launch',
  },
  {
    id: '1.8.9-ornithe',
    name: '1.8.9 PvP',
    mcVersion: '1.8.9',
    loader: 'Ornithe',
    tag: 'Classic',
    modsCount: 12,
    lastPlayed: 'Ready to launch',
  },
];

export interface ModEntry {
  id: string;
  name: string;
  category: 'Performance' | 'PvP' | 'HUD' | 'Utility';
  version: string;
  enabled: boolean;
  description: string;
}

export const DEFAULT_MODS: ModEntry[] = [
  {
    id: 'sodium',
    name: 'Sodium',
    category: 'Performance',
    version: '0.6.x',
    enabled: true,
    description: 'Modern rendering engine for massive FPS boosts.',
  },
  {
    id: 'lithium',
    name: 'Lithium',
    category: 'Performance',
    version: '0.15.x',
    enabled: true,
    description: 'Game logic & physics optimization without changing vanilla.',
  },
  {
    id: 'keystrokes',
    name: 'Keystrokes HUD',
    category: 'HUD',
    version: '1.0.0',
    enabled: true,
    description: 'Minimalist on-screen WASD, CPS & mouse clicks overlay.',
  },
  {
    id: 'fps-display',
    name: 'FPS & Ping Display',
    category: 'HUD',
    version: '1.0.0',
    enabled: true,
    description: 'Clean corner counter styled with electric-blue theme.',
  },
  {
    id: 'freelook',
    name: 'Freelook',
    category: 'PvP',
    version: '1.2.0',
    enabled: false,
    description: 'Smooth 360-degree camera rotation (disabled on restricted servers).',
  },
  {
    id: 'discord-rpc',
    name: 'Discord Rich Presence',
    category: 'Utility',
    version: '1.0.0',
    enabled: true,
    description: 'Shows your active version & server in Discord.',
  },
];
