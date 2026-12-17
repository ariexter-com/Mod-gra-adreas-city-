/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppLanguage } from '../types';

export interface AppCopy {
  nav: {
    overview: string;
    mods: string;
    loadOrder: string;
    globalChat: string;
    rules: string;
    donate: string;
    settings: string;
    signInGoogle: string;
    switchAccount: string;
  };
  home: {
    kicker: string;
    heroLead: string;
    heroMiddle: string;
    heroTail: string;
    heroDesc: string;
    ctaMods: string;
    ctaChat: string;
    ctaDonate: string;
    showcaseAccess: string;
    showcasePlatforms: string;
    loginBonusTitle: string;
    loginBonusSignedIn: string;
    loginBonusGuest: string;
    activateBtn: string;
    kpiTotalMods: string;
    kpiActivePack: string;
    kpiChatCount: string;
    kpiFirstLogin: string;
    kpiFirstLoginVal: string;
    updatesTitlePrefix: string;
    updatesBadge: string;
    packHeading: string;
    managePack: string;
    toolsHeading: string;
    blueprintTitle: string;
    blueprintDesc: string;
    donateTitle: string;
    donateDescSuffix: string;
    rulesTitle: string;
    publicUpdates: { tag: string; title: string; detail: string }[];
  };
  frameStudio: {
    kicker: string;
    title: string;
    descPrefix: string;
    frame7dHighlight: string;
    descMiddle: string;
    helloWorldHighlight: string;
    descSuffix: string;
    claimCta: string;
    frame7dLabel: string;
    helloWorldLabel: string;
    remainingPrefix: string;
    expiredText: string;
    changeGallery: string;
    loginToChangeGallery: string;
    processing: string;
    resetGooglePhoto: string;
    card7dBadge: string;
    card7dTitle: string;
    card7dDesc: string;
    cardHwBadge: string;
    cardHwTitle: string;
    cardHwDesc: string;
    equipped: string;
    clickToEquip: string;
    expiredShort: string;
    preview7d: string;
    equippedPermanent: string;
    clickToEquipPermanent: string;
    previewHw: string;
    mortalitiLabel: string;
    cardMortalitiBadge: string;
    cardMortalitiTitle: string;
    cardMortalitiDesc: string;
    previewMortaliti: string;
    z2z4uLabel: string;
    card2z4uBadge: string;
    card2z4uTitle: string;
    card2z4uDesc: string;
    preview2z4u: string;
  };
  mods: {
    kicker: string;
    title: string;
    desc: string;
    exportPack: string;
    submitMod: string;
    searchPlaceholder: string;
    sortPopular: string;
    sortNewest: string;
    sortName: string;
    emptyTitle: string;
    emptyDesc: string;
    resetFilters: string;
    usedInPack: string;
    markAsUsed: string;
    details: string;
  };
  chat: {
    kicker: string;
    title: string;
    desc: string;
    switchAccount: string;
    tabLive: string;
    tabWorkspace: string;
    channelsTitle: string;
    moddersTitle: string;
    sendPlaceholderSignedIn: string;
    sendPlaceholderGuest: string;
    sendBtn: string;
    signInBtn: string;
  };
  rules: {
    kicker: string;
    title: string;
    desc: string;
    openChatBtn: string;
    rulesHeading: string;
    crashHeading: string;
  };
  donate: {
    kicker: string;
    title: string;
    editBtn: string;
    closeEditorBtn: string;
    danaCardTitle: string;
    danaCardSub: string;
    danaNumberLabel: string;
    copyBtn: string;
    copiedBtn: string;
    holderLabel: string;
    giftCardTitle: string;
    giftCardSub: string;
  };
  loadOrder: {
    kicker: string;
    title: string;
    desc: string;
    browseMods: string;
    priorityHeading: string;
  };
  settings: {
    title: string;
    subtitle: string;
    close: string;
    secLanguage: string;
    secLanguageSub: string;
    secAppearance: string;
    secAppearanceSub: string;
    frameColorLabel: string;
    glowLabel: string;
    glowSoft: string;
    glowCrisp: string;
    motionLabel: string;
    motionNormal: string;
    motionReduced: string;
    backdropLabel: string;
    backdropOn: string;
    backdropOff: string;
    frameCaptionLabel: string;
    secAvatar: string;
    secAvatarSub: string;
    secPlatform: string;
    secPlatformSub: string;
    defaultPlatformLabel: string;
    defaultGameLabel: string;
    secCommunity: string;
    secCommunitySub: string;
    presenceSyncLabel: string;
    presenceSyncOn: string;
    presenceSyncOff: string;
    resetBtn: string;
    resetDone: string;
    secAdmin: string;
    secAdminSub: string;
    adminActiveBadge: string;
    adminEmailLabel: string;
    adminPasswordLabel: string;
    adminClaimNote: string;
    adminClaimBtn: string;
    adminLoginBtn: string;
    adminLogoutBtn: string;
    adminNoticeLabel: string;
    adminNoticePlaceholder: string;
    adminNoticeSave: string;
    adminNoticeClear: string;
    adminNoticeSaved: string;
    adminSecretHint: string;
  };
  auth: {
    title: string;
    subtitle: string;
    googleBtn: string;
    orDivider: string;
    tabLogin: string;
    tabRegister: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    loginBtn: string;
    registerBtn: string;
    claimAdminBtn: string;
    firstRunAdminNote: string;
    missingFields: string;
    invalidCreds: string;
    emailInUse: string;
    weakPassword: string;
    emailProviderDisabled: string;
  };
  footerSuffix: string;
}

export const COPY_BY_LANG: Record<AppLanguage, AppCopy> = {
  id: {
    nav: {
      overview: 'Beranda',
      mods: 'Mods',
      loadOrder: 'Load Order',
      globalChat: 'Global Chat',
      rules: 'Rules',
      donate: 'Donasi',
      settings: 'Setelan',
      signInGoogle: 'Sign in with Google',
      switchAccount: 'Ganti Akun Google',
    },
    home: {
      kicker: 'Gratis untuk Semua · Multi-GTA Mod Hub',
      heroLead: 'Loss Sentos Andreas',
      heroMiddle: 'untuk semua',
      heroTail: 'GTA.',
      heroDesc:
        'Arsip mod PC Desktop dan Android Mobile yang rapi tanpa embel-embel norak. Semua mod, update komunitas, load order, dan aturan main bisa diakses gratis oleh siapa saja.',
      ctaMods: 'Lihat Semua Mod',
      ctaChat: 'Global Chat',
      ctaDonate: 'Donasi / Gift',
      showcaseAccess: 'Loss Sentos Andreas · Akses Publik',
      showcasePlatforms: 'PC Desktop & Android Mobile',
      loginBonusTitle: 'Hadiah Login Pertama: Bingkai GTA 7 Hari & Hello World',
      loginBonusSignedIn: 'Foto profil dapat diganti kapan saja dari galeri perangkat',
      loginBonusGuest: 'Login Google sekali untuk klaim bingkai & ganti foto dari galeri',
      activateBtn: 'Aktifkan',
      kpiTotalMods: 'Total Mod Multi-GTA',
      kpiActivePack: 'Aktif di Pack Kamu',
      kpiChatCount: 'Pesan Global Chat',
      kpiFirstLogin: 'Bingkai Login Pertama',
      kpiFirstLoginVal: '7 Hari + Hello World',
      updatesTitlePrefix: 'Update Publik',
      updatesBadge: 'Terbuka untuk Semua',
      packHeading: 'Mod Pilihan di Folder Game',
      managePack: 'Kelola Modpack',
      toolsHeading: 'Alat & Dukungan',
      blueprintTitle: 'GTA Load Order Blueprint',
      blueprintDesc:
        'Peta urutan prioritas ASI Loader, SilentPatch, ModLoader, dan tekstur HD dengan kontrol zoom & pan.',
      donateTitle: 'Dukung Creator via DANA & Gift Link',
      donateDescSuffix: 'Bantu server tetap gratis untuk semua pemain GTA.',
      rulesTitle: 'Aturan Komunitas & Tabel Kode Crash',
      publicUpdates: [
        {
          tag: 'Multi-GTA Archive',
          title: 'Dukungan penuh GTA San Andreas, GTA V, GTA IV & Vice City',
          detail:
            'Pilih game GTA favoritmu untuk PC Desktop maupun Android Mobile—semua daftar mod dan panduan install terbuka gratis.',
        },
        {
          tag: 'Komunitas Asli',
          title: '100% Sesama Pemain Tanpa Bot',
          detail:
            'Semua postingan mod, komentar, dan pesan di Global Chat dikirim langsung oleh sesama pemain asli yang terhubung.',
        },
        {
          tag: 'Login Pertama Kali',
          title: 'Bingkai GTA 7 Hari & Hello World Permanen',
          detail:
            'Khusus saat login Google pertama kali, dapatkan bingkai avatar GTA beranimasi 7 hari sekaligus bingkai Hello World permanen dan ganti foto dari galeri.',
        },
      ],
    },
    frameStudio: {
      kicker: 'Hadiah Login Pertama Kali · Bingkai Foto & Galeri',
      title: 'Bingkai Avatar Bercahaya & Foto Galeri',
      descPrefix: 'Hanya untuk login Google pertama kali: otomatis mendapat',
      frame7dHighlight: 'Bingkai GTA Animasi (7 Hari)',
      descMiddle: 'sekaligus membuka',
      helloWorldHighlight: 'Bingkai Hello World (Permanen)',
      descSuffix:
        '. Setelah login, foto avatar juga bisa diganti dengan gambar apa pun dari galeri perangkat.',
      claimCta: 'Login Google & Klaim Bingkai',
      frame7dLabel: 'Bingkai GTA Animasi (7 Hari)',
      helloWorldLabel: 'Bingkai Hello World (Permanen)',
      remainingPrefix: 'Sisa waktu 7 hari:',
      expiredText: 'Masa 7 hari selesai · Hello World aktif permanen',
      changeGallery: 'Ganti Foto Gallery',
      loginToChangeGallery: 'Login untuk Ganti Foto',
      processing: 'Memproses...',
      resetGooglePhoto: 'Foto Google',
      card7dBadge: '7 Hari',
      card7dTitle: 'Bingkai GTA Brutal (7 Hari)',
      card7dDesc:
        'Efek penuh brutal: cincin kejut energi, rotasi ganda berkecepatan tinggi, percikan listrik, dan mobil GTA mini bernitro api mengorbit bingkai. Berlaku 7 hari sejak login pertama.',
      cardHwBadge: 'Permanen · Update',
      cardHwTitle: 'Bingkai Hello World',
      cardHwDesc:
        'Cahaya halus emas-perak dengan kilau metalik ganda, bintang GTA beranimasi, percik bintang kecil, dan label Hello World yang diperbarui. Aktif selamanya.',
      equipped: 'Sedang dipasang',
      clickToEquip: 'Klik untuk pasang',
      expiredShort: 'Masa 7 hari sudah berakhir',
      preview7d: 'Preview · Gratis saat login pertama',
      equippedPermanent: 'Sedang dipasang (Permanen)',
      clickToEquipPermanent: 'Klik untuk pasang permanen',
      previewHw: 'Preview · Permanen setelah login pertama',
      mortalitiLabel: 'Bingkai Mortaliti · Core & Tajam',
      cardMortalitiBadge: 'Core · Tajam',
      cardMortalitiTitle: 'Bingkai Mortaliti',
      cardMortalitiDesc:
        'Efek core plasma merah-ungu berdenyut dengan bilah duri tajam berputar presisi & kilatan energi di sekeliling bingkai.',
      previewMortaliti: 'Preview · Efek Core & Tajam',
      z2z4uLabel: 'Bingkai 2Z4U (Unlock Spesial)',
      card2z4uBadge: 'Unlock Paling Keren',
      card2z4uTitle: 'Bingkai 2Z4U Prime',
      card2z4uDesc:
        'Bingkai unlock paling keren: cincin prisma cyan-emas-crimson tajam, bilah berlian berputar ganda, dan emblem 2Z4U permanen.',
      preview2z4u: 'Preview · Unlock 2Z4U Permanen',
    },
    mods: {
      kicker: 'Gratis untuk Semua · Multi-GTA Archive',
      title: 'Arsip Mod GTA (SA · V · IV · Vice City)',
      desc: 'Semua mod PC Desktop dan Android Mobile bebas dilihat gratis tanpa login. Tandai mod yang sedang kamu pakai atau bagikan mod buatanmu ke komunitas.',
      exportPack: 'Export Pack Saya',
      submitMod: 'Kirim Mod',
      searchPlaceholder: 'Cari mod berdasarkan judul, game GTA, author, atau folder install...',
      sortPopular: 'Paling Populer',
      sortNewest: 'Terbaru',
      sortName: 'Urutan Abjad (A–Z)',
      emptyTitle: 'Tidak ada mod di filter ini',
      emptyDesc: 'Coba reset filter game GTA, platform, atau kategori untuk melihat semua arsip mod.',
      resetFilters: 'Reset Filter',
      usedInPack: 'Dipakai di Pack',
      markAsUsed: 'Tandai Dipakai',
      details: 'Detail',
    },
    chat: {
      kicker: '100% Chat Manusia · Tanpa Bot',
      title: 'Global Community Chat',
      desc: 'Semua pesan berasal dari sesama pemain asli. Login Google pertama kali membuka bingkai GTA beranimasi 7 hari + Hello World permanen.',
      switchAccount: 'Ganti Akun Google',
      tabLive: 'Live Chat & Modders',
      tabWorkspace: 'Google Contacts & Gmail',
      channelsTitle: 'Channels',
      moddersTitle: 'Modders Terhubung',
      sendPlaceholderSignedIn: 'Kirim pesan ke',
      sendPlaceholderGuest: 'Sign in with Google untuk mulai mengirim pesan...',
      sendBtn: 'Kirim',
      signInBtn: 'Sign In',
    },
    rules: {
      kicker: 'Standar Komunitas · Gratis untuk Semua',
      title: 'Aturan Web & Panduan Modding',
      desc: 'Pedoman komunitas Loss Sentos Andreas agar modpack PC Desktop maupun Android Mobile di semua seri GTA tetap aman, rapi, dan bebas crash.',
      openChatBtn: 'Buka Global Chat',
      rulesHeading: 'Peraturan Komunitas Loss Sentos Andreas',
      crashHeading: 'Referensi Kode Crash GTA',
    },
    donate: {
      kicker: 'Gratis untuk Semua · Dukungan Sukarela',
      title: 'Dukung Creator Loss Sentos Andreas',
      editBtn: 'Atur DANA & Link Donasi',
      closeEditorBtn: 'Tutup Editor',
      danaCardTitle: 'Gift via DANA',
      danaCardSub: 'Transfer langsung ke dompet DANA',
      danaNumberLabel: 'Nomor DANA',
      copyBtn: 'Salin',
      copiedBtn: 'Tersalin',
      holderLabel: 'Atas Nama:',
      giftCardTitle: 'Link Donasi / Gift',
      giftCardSub: 'Dukungan cepat via halaman donasi',
    },
    loadOrder: {
      kicker: 'Arsitektur Zoom & Pan Interaktif',
      title: 'Load Order & Hook Blueprint',
      desc: 'Peta interaktif cara kerja ASI hooks, ModLoader priorities, CLEO scripts, dan HD texture packs di PC maupun Android. Geser, scroll zoom, atau klik node untuk inspeksi.',
      browseMods: 'Lihat Arsip Mod',
      priorityHeading: 'Urutan Prioritas Disarankan',
    },
    settings: {
      title: 'Pengaturan Web',
      subtitle: 'Bahasa, gaya bingkai, animasi & preferensi lokal',
      close: 'Tutup',
      secLanguage: 'Bahasa Antarmuka (Language)',
      secLanguageSub: 'Pilih bahasa tampilan web',
      secAppearance: 'Tampilan, Cahaya & Animasi',
      secAppearanceSub: 'Atur gaya cahaya bingkai & latar CJ',
      frameColorLabel: 'Corak Bingkai Bercahaya',
      glowLabel: 'Intensitas Cahaya Bingkai',
      glowSoft: 'Halus (Anti Norak)',
      glowCrisp: 'Tegas',
      motionLabel: 'Animasi Bingkai & Orbit GTA',
      motionNormal: 'Aktif (Mulus)',
      motionReduced: 'Hemat Gerak',
      backdropLabel: 'Logo CJ & Siluet Kota di Latar',
      backdropOn: 'Tampil',
      backdropOff: 'Sembunyi',
      frameCaptionLabel: 'Label Bingkai di Avatar Besar',
      secAvatar: '4 Pilihan Bingkai & Foto Galeri',
      secAvatarSub: 'Pilih 7 hari brutal atau 3 bingkai permanen',
      secPlatform: 'Filter Awal Mod & Reset Lokal',
      secPlatformSub: 'Platform & game GTA default di katalog',
      defaultPlatformLabel: 'Filter Platform Awal',
      defaultGameLabel: 'Game GTA Utama',
      secCommunity: 'Komunitas & Sinkronisasi Profil',
      secCommunitySub: 'Tampil di daftar modder & status online',
      presenceSyncLabel: 'Sinkron Status di Modders Online',
      presenceSyncOn: 'Aktif',
      presenceSyncOff: 'Privat',
      resetBtn: 'Reset Preferensi Tampilan',
      resetDone: 'Pengaturan dikembalikan ke standar.',
      secAdmin: 'Akses Owner / Admin Web',
      secAdminSub: 'Centang ijo terverifikasi & pengumuman web',
      adminActiveBadge: 'Owner · Centang Ijo Aktif',
      adminEmailLabel: 'Email Gmail Admin',
      adminPasswordLabel: 'Password Web Admin',
      adminClaimNote:
        'Password admin web belum diklaim. Masukkan password pilihan kamu untuk mengunci akses admin web di server.',
      adminClaimBtn: 'Aktifkan & Masuk sebagai Owner',
      adminLoginBtn: 'Masuk Panel Owner',
      adminLogoutBtn: 'Keluar Sesi Admin',
      adminNoticeLabel: 'Pengumuman Web Publik (Tampil di Beranda)',
      adminNoticePlaceholder: 'Tulis info update mod atau pengumuman resmi...',
      adminNoticeSave: 'Pasang Pengumuman',
      adminNoticeClear: 'Hapus',
      adminNoticeSaved: 'Pengumuman web diperbarui.',
      adminSecretHint:
        'Tip: Setel ADMIN_PASSCODE di Settings > Secrets jika ingin password permanen di semua restart.',
    },
    auth: {
      title: 'Masuk Akun · Gmail & Password',
      subtitle: 'Login 1-klik Google atau gunakan Email & Password',
      googleBtn: 'Lanjutkan dengan Google / Gmail',
      orDivider: 'atau Email & Password',
      tabLogin: 'Masuk',
      tabRegister: 'Daftar Baru',
      nameLabel: 'Nama Tampilan',
      emailLabel: 'Email Gmail',
      passwordLabel: 'Password',
      loginBtn: 'Masuk dengan Email & Password',
      registerBtn: 'Buat Akun Baru',
      claimAdminBtn: 'Klaim & Masuk Owner Web',
      firstRunAdminNote:
        'Email Owner terdeteksi! Password yang dimasukkan akan langsung di-hash di server sebagai password Web Admin pertama kali.',
      missingFields: 'Lengkapi email Gmail dan password terlebih dahulu.',
      invalidCreds: 'Email atau password tidak sesuai.',
      emailInUse: 'Email ini sudah terdaftar. Gunakan tab Masuk.',
      weakPassword: 'Password minimal 6 karakter (8+ karakter untuk Owner Web).',
      emailProviderDisabled:
        'Login Email/Password Firebase belum diaktifkan di Firebase Console (Authentication → Sign-in method → Email/Password). Gunakan tombol Google di atas, atau login pakai email Admin.',
    },
    footerSuffix: 'Gratis untuk Semua · GTA SA, V, IV & Vice City',
  },
  en: {
    nav: {
      overview: 'Overview',
      mods: 'Mods',
      loadOrder: 'Load Order',
      globalChat: 'Global Chat',
      rules: 'Rules',
      donate: 'Donate',
      settings: 'Settings',
      signInGoogle: 'Sign in with Google',
      switchAccount: 'Switch Google Account',
    },
    home: {
      kicker: 'Free for Everyone · Multi-GTA Mod Hub',
      heroLead: 'Loss Sentos Andreas',
      heroMiddle: 'for every',
      heroTail: 'GTA.',
      heroDesc:
        'A clean PC Desktop and Android Mobile mod archive without clutter. Every mod, community update, load order map, and rule guide is free for everyone to browse.',
      ctaMods: 'Browse All Mods',
      ctaChat: 'Global Chat',
      ctaDonate: 'Donate / Gift',
      showcaseAccess: 'Loss Sentos Andreas · Public Access',
      showcasePlatforms: 'PC Desktop & Android Mobile',
      loginBonusTitle: 'First-Login Reward: 7-Day GTA Frame & Hello World',
      loginBonusSignedIn: 'Profile photo can be replaced anytime from device gallery',
      loginBonusGuest: 'Sign in once with Google to claim frames & use gallery photos',
      activateBtn: 'Activate',
      kpiTotalMods: 'Total Multi-GTA Mods',
      kpiActivePack: 'Active in Your Pack',
      kpiChatCount: 'Global Chat Messages',
      kpiFirstLogin: 'First-Login Frames',
      kpiFirstLoginVal: '7 Days + Hello World',
      updatesTitlePrefix: 'Public Updates',
      updatesBadge: 'Open to All',
      packHeading: 'Selected Mods in Game Folder',
      managePack: 'Manage Modpack',
      toolsHeading: 'Tools & Support',
      blueprintTitle: 'GTA Load Order Blueprint',
      blueprintDesc:
        'Interactive priority graph for ASI Loader, SilentPatch, ModLoader, and HD textures with zoom & pan controls.',
      donateTitle: 'Support Creator via DANA & Gift Link',
      donateDescSuffix: 'Help keep the hub free for every GTA player.',
      rulesTitle: 'Community Rules & Crash Code Reference',
      publicUpdates: [
        {
          tag: 'Multi-GTA Archive',
          title: 'Full support for GTA San Andreas, GTA V, GTA IV & Vice City',
          detail:
            'Pick your favorite GTA title for PC Desktop or Android Mobile—all mod entries and install paths are free to view.',
        },
        {
          tag: 'Human Community',
          title: '100% Real Players with Zero Bots',
          detail:
            'Every mod submission, comment, and Global Chat message comes directly from verified human players.',
        },
        {
          tag: 'First Login Only',
          title: '7-Day GTA Animated Frame & Permanent Hello World',
          detail:
            'On your very first Google sign-in, unlock a 7-day animated GTA avatar frame plus a permanent Hello World frame and gallery photo upload.',
        },
      ],
    },
    frameStudio: {
      kicker: 'First-Login Reward · Avatar Frames & Gallery',
      title: 'Glowing Avatar Frames & Gallery Photo',
      descPrefix: 'Granted on first Google sign-in only: automatically unlocks',
      frame7dHighlight: 'Animated GTA Frame (7 Days)',
      descMiddle: 'alongside the',
      helloWorldHighlight: 'Hello World Frame (Permanent)',
      descSuffix:
        '. Once signed in, you can replace your avatar picture with any photo from your device gallery.',
      claimCta: 'Sign in with Google & Claim',
      frame7dLabel: 'Animated GTA Frame (7 Days)',
      helloWorldLabel: 'Hello World Frame (Permanent)',
      remainingPrefix: '7-day timer left:',
      expiredText: '7-day period ended · Hello World active permanently',
      changeGallery: 'Pick from Gallery',
      loginToChangeGallery: 'Sign in to Pick Photo',
      processing: 'Processing...',
      resetGooglePhoto: 'Google Photo',
      card7dBadge: '7 Days',
      card7dTitle: 'Brutal GTA Frame (7 Days)',
      card7dDesc:
        'Full kinetic energy effects: pulsing shockwave halo, dual counter-spinning blades, rim sparks, and a nitro-flame GTA coupe orbiting the ring. Valid 7 days from first sign-in.',
      cardHwBadge: 'Permanent · Updated',
      cardHwTitle: 'Hello World Frame',
      cardHwDesc:
        'Refined champagne-gold glow with dual metallic sheen, animated GTA star, micro-sparkle accent, and updated Hello World plate. Unlocked forever.',
      equipped: 'Currently equipped',
      clickToEquip: 'Click to equip',
      expiredShort: '7-day window has ended',
      preview7d: 'Preview · Free on first sign-in',
      equippedPermanent: 'Equipped (Permanent)',
      clickToEquipPermanent: 'Click to equip permanently',
      previewHw: 'Preview · Permanent after first sign-in',
      mortalitiLabel: 'Mortaliti Frame · Razor Core',
      cardMortalitiBadge: 'Sharp Core',
      cardMortalitiTitle: 'Mortaliti Frame',
      cardMortalitiDesc:
        'High-contrast crimson-violet plasma core with razor-sharp rotating blade spikes and crisp electric rim streaks.',
      previewMortaliti: 'Preview · Sharp Core Effects',
      z2z4uLabel: '2Z4U Frame (Signature Unlock)',
      card2z4uBadge: 'Top Unlock',
      card2z4uTitle: '2Z4U Prime Frame',
      card2z4uDesc:
        'Flagship signature unlock: triple prism cyan-gold-crimson ring, dual razor diamond arcs, and permanent 2Z4U crest.',
      preview2z4u: 'Preview · 2Z4U Flagship Unlock',
    },
    mods: {
      kicker: 'Free for Everyone · Multi-GTA Archive',
      title: 'GTA Mod Archive (SA · V · IV · Vice City)',
      desc: 'All PC Desktop and Android Mobile mods are free to browse without login. Mark mods in your pack or publish your own release to the community.',
      exportPack: 'Export My Pack',
      submitMod: 'Submit Mod',
      searchPlaceholder: 'Search mods by title, GTA game, author, or install folder...',
      sortPopular: 'Most Popular',
      sortNewest: 'Recently Added',
      sortName: 'Alphabetical (A–Z)',
      emptyTitle: 'No mods match these filters',
      emptyDesc: 'Reset your GTA game, platform, or category filters to view the full archive.',
      resetFilters: 'Reset Filters',
      usedInPack: 'Used in Pack',
      markAsUsed: 'Mark as Used',
      details: 'Details',
    },
    chat: {
      kicker: '100% Human Chat · No Bots',
      title: 'Global Community Chat',
      desc: 'Every message comes from real players. First-time Google sign-in unlocks the 7-day animated GTA frame + permanent Hello World frame.',
      switchAccount: 'Switch Google Account',
      tabLive: 'Live Chat & Modders',
      tabWorkspace: 'Google Contacts & Gmail',
      channelsTitle: 'Channels',
      moddersTitle: 'Connected Modders',
      sendPlaceholderSignedIn: 'Message #',
      sendPlaceholderGuest: 'Sign in with Google to start chatting...',
      sendBtn: 'Send',
      signInBtn: 'Sign In',
    },
    rules: {
      kicker: 'Community Standards · Free for All',
      title: 'Site Rules & Modding Guide',
      desc: 'Community guidelines for Loss Sentos Andreas so PC Desktop and Android Mobile modpacks stay clean and crash-free.',
      openChatBtn: 'Open Global Chat',
      rulesHeading: 'Loss Sentos Andreas Community Rules',
      crashHeading: 'GTA Crash Opcode Reference',
    },
    donate: {
      kicker: 'Free for Everyone · Voluntary Support',
      title: 'Support Loss Sentos Andreas Creator',
      editBtn: 'Edit DANA & Gift Link',
      closeEditorBtn: 'Close Editor',
      danaCardTitle: 'Gift via DANA',
      danaCardSub: 'Direct transfer to DANA wallet',
      danaNumberLabel: 'DANA Number',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      holderLabel: 'Account Holder:',
      giftCardTitle: 'Donation / Gift Link',
      giftCardSub: 'Quick support via donation page',
    },
    loadOrder: {
      kicker: 'Interactive Zoom & Pan Architecture',
      title: 'Load Order & Hook Blueprint',
      desc: 'Interactive map showing how ASI hooks, ModLoader priorities, CLEO scripts, and HD texture packs work on PC and Android. Drag, zoom, or click nodes to inspect.',
      browseMods: 'Browse Mod Archive',
      priorityHeading: 'Recommended Priority Order',
    },
    settings: {
      title: 'Site Settings',
      subtitle: 'Language, frame glow, motion & local preferences',
      close: 'Close',
      secLanguage: 'Interface Language',
      secLanguageSub: 'Switch display language',
      secAppearance: 'Appearance, Glow & Motion',
      secAppearanceSub: 'Customize frame aura & CJ backdrop',
      frameColorLabel: 'Glowing Frame Accent',
      glowLabel: 'Frame Glow Intensity',
      glowSoft: 'Soft (Subtle)',
      glowCrisp: 'Crisp',
      motionLabel: 'Frame & Mini GTA Animation',
      motionNormal: 'Smooth Active',
      motionReduced: 'Reduced Motion',
      backdropLabel: 'Backdrop CJ Logo & Skyline',
      backdropOn: 'Shown',
      backdropOff: 'Hidden',
      frameCaptionLabel: 'Frame Plate on Large Avatar',
      secAvatar: '4 Avatar Frames & Gallery Photo',
      secAvatarSub: 'Pick 7-day brutal or 3 permanent frames',
      secPlatform: 'Default Mod Filters & Local Cache',
      secPlatformSub: 'Starting platform & GTA game filter',
      defaultPlatformLabel: 'Default Mod Platform',
      defaultGameLabel: 'Default GTA Edition',
      secCommunity: 'Community & Presence Sync',
      secCommunitySub: 'Online modders visibility & profile sync',
      presenceSyncLabel: 'Show in Connected Modders',
      presenceSyncOn: 'Visible',
      presenceSyncOff: 'Private',
      resetBtn: 'Reset Display Preferences',
      resetDone: 'Preferences restored to defaults.',
      secAdmin: 'Owner / Web Admin Access',
      secAdminSub: 'Verified green badge & site announcement',
      adminActiveBadge: 'Owner · Green Badge Active',
      adminEmailLabel: 'Admin Gmail Email',
      adminPasswordLabel: 'Web Admin Password',
      adminClaimNote:
        'Web admin password is unclaimed. Enter your chosen password below to lock and activate server-verified Owner access.',
      adminClaimBtn: 'Claim & Sign in as Owner',
      adminLoginBtn: 'Sign in to Owner Panel',
      adminLogoutBtn: 'Lock Admin Session',
      adminNoticeLabel: 'Public Site Announcement (Shown on Home)',
      adminNoticePlaceholder: 'Write an official mod update or announcement...',
      adminNoticeSave: 'Publish Banner',
      adminNoticeClear: 'Clear',
      adminNoticeSaved: 'Site announcement updated.',
      adminSecretHint:
        'Tip: Set ADMIN_PASSCODE in Settings > Secrets to persist the admin passcode across restarts.',
    },
    auth: {
      title: 'Sign In · Gmail & Password',
      subtitle: '1-click Google sign-in or Email & Password',
      googleBtn: 'Continue with Google / Gmail',
      orDivider: 'or Email & Password',
      tabLogin: 'Sign In',
      tabRegister: 'Create Account',
      nameLabel: 'Display Name',
      emailLabel: 'Gmail Address',
      passwordLabel: 'Password',
      loginBtn: 'Sign in with Email & Password',
      registerBtn: 'Create Account',
      claimAdminBtn: 'Claim & Enter Web Owner',
      firstRunAdminNote:
        'Authorized Owner email detected! Submitting will hash and claim this password on the server for first-run Web Admin access.',
      missingFields: 'Please enter both email and password.',
      invalidCreds: 'Invalid email or password.',
      emailInUse: 'This email is already registered. Switch to Sign In.',
      weakPassword: 'Password must be at least 6 characters (8+ for Web Owner).',
      emailProviderDisabled:
        'Firebase Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password). Use the Google button above or sign in with an Admin email.',
    },
    footerSuffix: 'Free for All · GTA SA, V, IV & Vice City',
  },
};
