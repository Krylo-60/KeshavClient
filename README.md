<p align="center">
  <img src="public/logo-hero.png" alt="Kushu Client Logo" width="140" />
</p>

<h1 align="center">Kushu Client</h1>

<p align="center">
  <strong>Fast, clean, server-safe Minecraft Fabric modpacks &amp; upcoming Rust + Tauri launcher.</strong>
</p>

<p align="center">
  <a href="https://github.com/Krylo-60/KushuClient/releases/tag/v1.0.0">Downloads (v1.0.0)</a> &bull;
  <a href="https://www.krims-code.net/projects/kushu-client">Project Page</a> &bull;
  <a href="https://www.krims-code.net/projects/kushu-store">Cosmetics Store (Free Beta)</a> &bull;
  <a href="https://discord.gg/furh3ueV6Y">Discord</a>
</p>

---

## Status

- **Modpacks (`v1.0.0`):** Live for download (**1.21.1**, **1.21.11**, and **26.2 Fabric** `.mrpack`)
- **Desktop Launcher App (`kushu-launcher`):** In active development (coming soon)
- **Cosmetics Store:** Free beta showcase live on the web

## Modpack Downloads

Import any `.mrpack` directly into **Modrinth App**, **Prism Launcher**, or **OneClient**:

| Minecraft Version | File | Contents |
|---|---|---|
| **1.21.1 Fabric** | [`KushuClient-1.21.1-Fabric-1.0.0.mrpack`](https://github.com/Krylo-60/KushuClient/releases/download/v1.0.0/KushuClient-1.21.1-Fabric-1.0.0.mrpack) | 23 mods + 3 shaders |
| **1.21.11 Fabric** | [`KushuClient-1.21.11-Fabric-1.0.0.mrpack`](https://github.com/Krylo-60/KushuClient/releases/download/v1.0.0/KushuClient-1.21.11-Fabric-1.0.0.mrpack) | 21 mods + 3 shaders |
| **26.2 Fabric** | [`KushuClient-26.2-Fabric-1.0.0.mrpack`](https://github.com/Krylo-60/KushuClient/releases/download/v1.0.0/KushuClient-26.2-Fabric-1.0.0.mrpack) | 21 mods + 3 shaders |

### Bundled Highlights
- **Performance:** Sodium, Lithium, FerriteCore, ImmediatelyFast, Entity Culling *(+ ModernFix on 1.21.1)*
- **Shaders & Visuals:** Iris Shaders, **Complementary Reimagined**, **BSL Shaders**, **MakeUp - Ultra Fast**, LambDynamicLights, 3D Skin Layers, Continuity
- **HUD & QoL:** Mod Menu, Zoomify, AppleSkin, BetterF3, Status Effect Timer, Mouse Tweaks, Jade, Shulker Box Tooltip *(+ EMI on 1.21.1)*
- **Core:** Fabric API, Fabric Language Kotlin, Cloth Config API, YetAnotherConfigLib (YACL)

## Launcher Development (Rust + Tauri v2)

```bash
npm install
npm run dev       # Instant CSS/UI preview at http://localhost:1420
npm run build     # Type-check & production frontend bundle
npm run tauri dev # Native desktop window (requires Rust + C++ Build Tools)
```

### Features
- Electric-blue obsidian glass UI (`React + TypeScript + Tailwind CSS`)
- Frameless custom title bar (`Home`, `Versions`, `Mods`, `Settings`)
- Live **Modrinth API** mod search inside the **Mods** tab (no API key required)
- GitHub Actions workflow (`.github/workflows/build.yml`) for cloud Windows builds

## License & Disclaimer

&copy; 2026 **Kushu Client** (Krishiv P B). Not affiliated with Mojang AB or Microsoft. All bundled third-party mods and shaders belong to their respective creators on Modrinth.
