/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DataFlowGraph, GtaModItem } from '../types';

export const CURATED_GTA_SA_MODS: GtaModItem[] = [
  {
    id: 'silentpatch-sa-b33',
    title: 'SilentPatch SA',
    gameTitle: 'gtasa',
    category: 'core',
    platform: 'pc',
    version: 'Build 33',
    authorName: 'Silent',
    sizeLabel: '1.2 MB',
    installPath: 'root/SilentPatchSA.asi',
    dependencies: ['ASI Loader (vorbisFile.dll)'],
    compatibleBuild: '1.0 US / Hoodlum (PC)',
    defaultUsed: true,
    summary:
      'Essential stability and bugfix ASI plugin for GTA San Andreas PC. Restores missing PS2 visual details, fixes dual-monitor mouse lock, corrects frame-limiter timing, and prevents dozens of stock PC crashes.',
    configSnippet: `[SilentPatch]
FPSLimit=60
TwoPassRendering=1
NVCacheWorkaround=0
SmallSteamSupport=1`,
    createdAtMs: 1734000000000,
  },
  {
    id: 'skygfx-sa-directx',
    title: 'SkyGfx Extended + PS2 Colorcycle',
    gameTitle: 'gtasa',
    category: 'graphics',
    platform: 'pc',
    version: 'v4.2b',
    authorName: 'aap',
    sizeLabel: '12.4 MB',
    installPath: 'modloader/SkyGfx/',
    dependencies: ['ASI Loader', 'SilentPatch SA'],
    compatibleBuild: '1.0 US (PC)',
    defaultUsed: true,
    summary:
      'Brings back authentic warm Los Santos sunset colorcycle, PS2 radiosity, dual-pass vehicle reflections, and road lighting without heavy FPS drops.',
    configSnippet: `[SkyGfx]
buildingPipe=PS2
vehiclePipe=Env
colorFilter=PS2
radiosity=1`,
    createdAtMs: 1733900000000,
  },
  {
    id: 'jdm-lore-vehicle-pack',
    title: '90s JDM & Lore Vehicle Pack',
    gameTitle: 'gtasa',
    category: 'vehicles',
    platform: 'both',
    version: 'v2.4',
    authorName: 'Automan & Calvin',
    sizeLabel: '186.4 MB',
    installPath: 'PC: modloader/Vehicles_90s/ | Android: gta3.img + txd',
    dependencies: ['PC: ModLoader 0.3.7 | Android: TXD Tool + IMG Tool'],
    compatibleBuild: 'PC 1.0 US & Android v2.00/v2.10',
    defaultUsed: true,
    summary:
      'Lore-accurate 1990s street coupes and tuners replacing Elegy, Sultan, Jester, Uranus, and Sabre. Includes DFF-only mobile-friendly variants and tuned handling.cfg lines.',
    configSnippet: `; Add to modloader/Vehicles_90s/vehicles.txt
ELEGY   elegy.dff   elegy.txd
SULTAN  sultan.dff  sultan.txd
JESTER  jester.dff  jester.txd`,
    createdAtMs: 1733800000000,
  },
  {
    id: 'rosa-grove-hd-overhaul',
    title: 'RoSA Project Evolved + Grove HD',
    gameTitle: 'gtasa',
    category: 'maps',
    platform: 'both',
    version: 'v1.5 Evolved',
    authorName: 'Dima001rus & Maqs',
    sizeLabel: '640.0 MB',
    installPath: 'PC: modloader/RoSA_GroveHD/ | Android: files/texdb/gta3/',
    dependencies: ['PC: ModLoader + MixSets | Android: Fastman92 Limit Adjuster'],
    compatibleBuild: 'PC 1.0 US & Android v2.00+',
    defaultUsed: true,
    summary:
      'High-definition asphalt roads, palm bark, sidewalks, and Ganton cul-de-sac architecture crafted to stay faithful to 1992 Los Santos proportions while replacing blurry stock textures.',
    configSnippet: `; modloader.ini priority recommendation
[Priority]
RoSA_GroveHD = 45
SkyGfx = 60`,
    createdAtMs: 1733700000000,
  },
  {
    id: 'cleo4-widescreen-hud',
    title: 'CLEO 4.4 + Minimal Widescreen HUD',
    gameTitle: 'gtasa',
    category: 'scripts',
    platform: 'pc',
    version: 'v4.4.4',
    authorName: 'Seemann & DK22Pac',
    sizeLabel: '8.4 MB',
    installPath: 'root/CLEO/ & modloader/HUD/',
    dependencies: ['ASI Loader', 'Widescreen Fix (ThirteenAG)'],
    compatibleBuild: '1.0 US (PC)',
    defaultUsed: true,
    summary:
      'Core CLEO scripting runtime paired with a crisp widescreen radar, clean numeric health/armor bars, and quick-switch radio wheel.',
    configSnippet: `[WidescreenFix]
ResX=1920
ResY=1080
HudWidthScale=0.85`,
    createdAtMs: 1733600000000,
  },
  {
    id: 'aml-android-modloader',
    title: 'AML (Android Mod Loader)',
    gameTitle: 'gtasa',
    category: 'core',
    platform: 'android',
    version: 'v1.2.5',
    authorName: 'RusJJ',
    sizeLabel: '3.6 MB',
    installPath: 'Android/data/com.rockstargames.gtasa/mods/',
    dependencies: ['GTA SA Android v2.00 / v2.10 APK'],
    compatibleBuild: 'Android 9-14 (ARM32/ARM64)',
    defaultUsed: true,
    summary:
      'Standard mod loader for GTA San Andreas Mobile. Loads .so native plugins, SkyGfx Mobile, and widescreen tweaks cleanly without recompiling APK dex files.',
    configSnippet: `# Android/configs/AML/aml.cfg
load_mods=1
verbose_log=0
use_sa_utils=1`,
    createdAtMs: 1733550000000,
  },
  {
    id: 'cleo-android-touch-pack',
    title: 'CLEO Android (.csa / .csi) + Touch Menu',
    gameTitle: 'gtasa',
    category: 'scripts',
    platform: 'android',
    version: 'v2.0.2',
    authorName: 'Alexander Blade',
    sizeLabel: '4.8 MB',
    installPath: 'Android/data/com.rockstargames.gtasa/files/',
    dependencies: ['AML or CLEO-patched libcleo.so'],
    compatibleBuild: 'Android v2.00 / v2.10',
    defaultUsed: true,
    summary:
      'Mobile scripting framework enabling swipe-down CLEO menu, car spawner, weather control, first-person view, and .csa/.csi scripts on touchscreen.',
    configSnippet: `# .csa = auto-start script
# .csi = triggered via swipe-down CLEO menu`,
    createdAtMs: 1733520000000,
  },
  {
    id: 'open-limit-adjuster',
    title: 'Open Limit Adjuster',
    gameTitle: 'gtasa',
    category: 'core',
    platform: 'pc',
    version: 'v1.5.7',
    authorName: 'LINK/2012',
    sizeLabel: '680 KB',
    installPath: 'root/III.VC.SA.LimitAdjuster.asi',
    dependencies: ['ASI Loader'],
    compatibleBuild: '1.0 US (PC)',
    defaultUsed: true,
    summary:
      'Dynamically increases GTA SA engine memory pools (vehicles, pedestrians, IPLs, buildings) so multi-gigabyte ModLoader setups boot without 0x004C678E crashes.',
    configSnippet: `[SALIMITS]
PtrNodeSingle=unlimited
Buildings=unlimited`,
    createdAtMs: 1733480000000,
  },
  {
    id: 'gtav-scripthookv',
    title: 'Script Hook V + ASI Loader',
    gameTitle: 'gtav',
    category: 'core',
    platform: 'pc',
    version: 'v1.0.3274',
    authorName: 'Alexander Blade',
    sizeLabel: '1.8 MB',
    installPath: 'GTA V root/ScriptHookV.dll & dinput8.dll',
    dependencies: ['GTA V PC Legacy / Story Mode'],
    compatibleBuild: 'GTA V PC Story Mode',
    defaultUsed: false,
    summary:
      'Core native library that allows GTA V custom .asi scripts and trainers to run cleanly in single-player Story Mode (automatically disables itself in GTA Online).',
    configSnippet: `; Copy ScriptHookV.dll and dinput8.dll
; into the main GTA V directory next to GTA5.exe`,
    createdAtMs: 1733440000000,
  },
  {
    id: 'gtav-openiv-mods-folder',
    title: 'OpenIV ASI + Heap & Packfile Limit Adjuster',
    gameTitle: 'gtav',
    category: 'core',
    platform: 'pc',
    version: 'v4.1 + HeapAdjuster',
    authorName: 'OpenIV Team & Unknown Modder',
    sizeLabel: '5.4 MB',
    installPath: 'GTA V root/OpenIV.asi & mods/',
    dependencies: ['dinput8.dll (ASI Loader)'],
    compatibleBuild: 'GTA V PC',
    defaultUsed: false,
    summary:
      'Isolates add-on vehicles, MLO interiors, and texture edits inside the safe mods/ folder while raising game heap memory so add-on car packs load without ERR_MEM_EMBEDDEDALLOC.',
    configSnippet: `[HeapAdjuster]
HeapSize=2048
[PackfileLimitAdjuster]
ExtraPackfiles=1000`,
    createdAtMs: 1733400000000,
  },
  {
    id: 'gtav-visualv',
    title: 'VisualV Lighting & Weather Overhaul',
    gameTitle: 'gtav',
    category: 'graphics',
    platform: 'pc',
    version: 'v1.0.550',
    authorName: '_CP_ & robi29',
    sizeLabel: '142.0 MB',
    installPath: 'GTA V/mods/update/update.rpf',
    dependencies: ['OpenIV.asi', 'mods/ folder'],
    compatibleBuild: 'GTA V PC',
    defaultUsed: false,
    summary:
      'Rebuilds Los Santos GTA V atmospheric haze, volumetric clouds, nighttime skyline reflections, and sunset tones with zero extra GPU shader cost.',
    configSnippet: `; Install VisualV.oiv via OpenIV Package Installer
; Target strictly: mods/ folder`,
    createdAtMs: 1733360000000,
  },
  {
    id: 'gtaiv-fusionfix',
    title: 'GTA IV FusionFix + ZolikaPatch',
    gameTitle: 'gtaiv',
    category: 'core',
    platform: 'pc',
    version: 'v2.4.1',
    authorName: 'ThirteenAG & Zolika1351',
    sizeLabel: '9.2 MB',
    installPath: 'GTA IV/plugins/GTAIV.EFLC.FusionFix.asi',
    dependencies: ['Ultimate ASI Loader (dinput8.dll)'],
    compatibleBuild: 'GTA IV Complete Edition / 1.0.7.0 / 1.0.8.0',
    defaultUsed: false,
    summary:
      'Fixes broken PC port shaders, console bloom parity, cutscene 60 FPS lock, vehicle lights, and shadow filtering in Liberty City.',
    configSnippet: `[MAIN]
SkipIntro=1
BorderlessWindowed=1
ConsoleGamma=1`,
    createdAtMs: 1733320000000,
  },
  {
    id: 'gtaiv-dxvk-vulkan',
    title: 'DXVK Vulkan Wrapper for GTA IV',
    gameTitle: 'gtaiv',
    category: 'graphics',
    platform: 'pc',
    version: 'v2.4',
    authorName: 'doitsujin',
    sizeLabel: '11.0 MB',
    installPath: 'GTA IV root/d3d9.dll & dxvk.conf',
    dependencies: ['Vulkan 1.3 GPU Drivers'],
    compatibleBuild: 'GTA IV PC (DirectX 9 to Vulkan)',
    defaultUsed: false,
    summary:
      'Translates GTA IV DirectX 9 draw calls into Vulkan, eliminating severe Liberty City micro-stutters and boosting average frame rates on modern GPUs.',
    configSnippet: `# dxvk.conf inside GTA IV root folder
dxgi.maxFrameLatency = 1
d3d9.maxFrameLatency = 1`,
    createdAtMs: 1733280000000,
  },
  {
    id: 'gtavc-silentpatch-widescreen',
    title: 'SilentPatch VC + Widescreen Fix',
    gameTitle: 'gtavc',
    category: 'core',
    platform: 'pc',
    version: 'Build 31',
    authorName: 'Silent & ThirteenAG',
    sizeLabel: '2.4 MB',
    installPath: 'GTA Vice City/scripts/SilentPatchVC.asi',
    dependencies: ['ASI Loader (mss32.dll)'],
    compatibleBuild: 'GTA Vice City 1.0 (PC)',
    defaultUsed: false,
    summary:
      'Fixes Vice City frame-pacing bugs, restores vehicle rotor/siren reflections, scales HUD and radar cleanly for 16:9 screens, and eliminates mouse lock issues.',
    configSnippet: `[SilentPatch]
FPSLimit=60
[WidescreenFix]
HudWidthScale=0.9`,
    createdAtMs: 1733240000000,
  },
  {
    id: 'gtavc-cleo-mobile',
    title: 'CLEO Vice City + Mobile .csa Pack',
    gameTitle: 'gtavc',
    category: 'scripts',
    platform: 'both',
    version: 'v2.0',
    authorName: 'Seemann & Alexander Blade',
    sizeLabel: '3.9 MB',
    installPath: 'PC: CLEO/ | Android: Android/data/com.rockstargames.gtavc/files/',
    dependencies: ['PC: ASI Loader | Android: CLEO VC APK/AML'],
    compatibleBuild: 'PC 1.0 & Android v1.09/v1.12',
    defaultUsed: false,
    summary:
      'Enables classic Vice City car spawner, Ocean Beach time-of-day selector, and quality-of-life scripts on both Desktop and Android touchscreen builds.',
    configSnippet: `# Place .cs scripts in CLEO/ (PC)
# Place .csa/.csi scripts in files/ (Android)`,
    createdAtMs: 1733200000000,
  },
];

export const GTA_SA_CRASH_CODES = [
  {
    code: '0x004C678E',
    cause: 'Vehicle or pedestrian model ID / streaming pool limit exceeded (common with HD car packs).',
    fix: 'Install Open Limit Adjuster (PC) or Fastman92 Limit Adjuster (PC/Android) and increase streaming memory.',
  },
  {
    code: '0x007F0BF7',
    cause: 'Corrupted or missing vehicle TXD/DFF texture inside gta3.img or ModLoader folder.',
    fix: 'Check the last installed vehicle mod, verify matching .dff and .txd filenames, or lower ModLoader priority.',
  },
  {
    code: '0x00534134',
    cause: 'Invalid IPL/IDE map object placement or conflicting map mods in the same district.',
    fix: 'Ensure only one map overhaul modifies the same block and install Open Limit Adjuster.',
  },
  {
    code: '0x00746929',
    cause: 'Incompatible gta_sa.exe version (Steam 3.0 / RGL) or outdated CLEO/ASI hook.',
    fix: 'Downgrade executable to clean 1.0 US Hoodlum and update SilentPatch SA + CLEO 4.4.',
  },
];

export const GTA_LOAD_ORDER_GRAPH: DataFlowGraph = {
  nodes: [
    {
      id: 'gta_sa_exe',
      group: 0,
      label: 'gta_sa.exe (1.0 US / AML)',
      layer: 'Base Executable',
      installPath: 'PC: gta_sa.exe | Android: com.rockstargames.gtasa',
      description: 'Clean 1.0 US PC executable or AML-patched Android binary required for mod hooks.',
    },
    {
      id: 'asi_loader',
      group: 1,
      label: 'ASI Loader / AML Core',
      layer: 'Hook Layer',
      installPath: 'PC: vorbisFile.dll | Android: libAML.so',
      description: 'Primary plugin loader that mounts .asi (PC) or .so (Android) runtime mods.',
    },
    {
      id: 'silentpatch',
      group: 2,
      label: 'SilentPatch SA (b33)',
      layer: 'Core Stability',
      installPath: 'SilentPatchSA.asi',
      description: 'Initializes early on PC to patch timer, mouse, and dual-pass rendering.',
    },
    {
      id: 'open_limit',
      group: 2,
      label: 'Open Limit / Fastman92',
      layer: 'Core Stability',
      installPath: 'III.VC.SA.LimitAdjuster.asi',
      description: 'Expands IPL, building, and vehicle entity pools dynamically for PC & Mobile.',
    },
    {
      id: 'mixsets',
      group: 2,
      label: 'MixSets v4.3.7',
      layer: 'Core Stability',
      installPath: 'modloader/MixSets/MixSets.asi',
      description: 'Sets StreamMemory=1024MB+ and optimizes ped/traffic streaming.',
    },
    {
      id: 'modloader',
      group: 3,
      label: 'ModLoader 0.3.7',
      layer: 'Virtual Filesystem',
      installPath: 'modloader.asi',
      description: 'Mounts virtual IMG/TXD/DFF overrides cleanly without touching gta3.img.',
    },
    {
      id: 'cleo4',
      group: 3,
      label: 'CLEO 4.4 / CLEO Android',
      layer: 'Scripting Runtime',
      installPath: 'PC: CLEO/ (.cs) | Android: files/ (.csa/.csi)',
      description: 'Executes .cs scripts on PC and .csa/.csi touch scripts on Android.',
    },
    {
      id: 'skygfx',
      group: 4,
      label: 'SkyGfx / Mobile Timecyc',
      layer: 'Graphics & Shaders',
      installPath: 'modloader/SkyGfx/ | files/data/timecyc.dat',
      description: 'PS2 colorcycle, sunset volumetrics, and vehicle env reflections.',
    },
    {
      id: 'project2dfx',
      group: 4,
      label: 'Project 2DFX',
      layer: 'Graphics & Shaders',
      installPath: 'modloader/Project2DFX/',
      description: 'Distant skyline streetlamps and highway light coronas.',
    },
    {
      id: 'imvehft',
      group: 5,
      label: 'ImVehFt 2.1.1',
      layer: 'Vehicle Systems',
      installPath: 'ImVehFt.asi',
      description: 'Turn signals, active steering wheel, and brake light hooks.',
    },
    {
      id: 'jdm_pack',
      group: 5,
      label: '90s JDM Vehicle Pack',
      layer: 'Assets',
      installPath: 'modloader/Vehicles_90s/',
      description: 'High-LOD street tuners tuned for ImVehFt and handling.cfg.',
    },
    {
      id: 'rosa_hd',
      group: 6,
      label: 'RoSA + Grove Street HD',
      layer: 'World Textures',
      installPath: 'modloader/RoSA_GroveHD/',
      description: '2K/4K roads, palms, and neighborhood textures (Priority 45).',
    },
    {
      id: 'widescreen_hud',
      group: 6,
      label: 'Widescreen HUD & Radar',
      layer: 'Interface',
      installPath: 'modloader/HUD/',
      description: '16:9 scaled radar, speedometer, and clean HUD typography.',
    },
  ],
  links: [
    { source: 'gta_sa_exe', target: 'asi_loader', value: 4 },
    { source: 'asi_loader', target: 'silentpatch', value: 3 },
    { source: 'asi_loader', target: 'open_limit', value: 3 },
    { source: 'asi_loader', target: 'modloader', value: 4 },
    { source: 'asi_loader', target: 'cleo4', value: 3 },
    { source: 'silentpatch', target: 'mixsets', value: 2 },
    { source: 'silentpatch', target: 'skygfx', value: 2 },
    { source: 'open_limit', target: 'project2dfx', value: 2 },
    { source: 'open_limit', target: 'rosa_hd', value: 2 },
    { source: 'mixsets', target: 'rosa_hd', value: 2 },
    { source: 'modloader', target: 'skygfx', value: 2 },
    { source: 'modloader', target: 'jdm_pack', value: 3 },
    { source: 'modloader', target: 'rosa_hd', value: 3 },
    { source: 'modloader', target: 'widescreen_hud', value: 2 },
    { source: 'cleo4', target: 'widescreen_hud', value: 2 },
    { source: 'imvehft', target: 'jdm_pack', value: 2 },
    { source: 'asi_loader', target: 'imvehft', value: 2 },
  ],
};
