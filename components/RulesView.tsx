/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, Monitor, Smartphone, AlertTriangle, MessageSquare, ArrowRight } from 'lucide-react';
import { GTA_SA_CRASH_CODES } from '../data/gtaSaMods';
import { ViewMode } from '../types';
import { AppCopy } from '../services/i18n';

interface RulesViewProps {
  onNavigate: (mode: ViewMode) => void;
  copy: AppCopy;
}

const COMMUNITY_RULES = [
  {
    number: '01',
    title: 'Hormati Pembuat Mod Asli (Author Credit)',
    detail:
      'Setiap mod yang dibagikan di Loss Sentos Andreas wajib mencantumkan nama kreator asli. Dilarang mengunggah ulang mod berbayar atau mengklaim karya orang lain.',
  },
  {
    number: '02',
    title: 'Cantumkan Game GTA & Platform (PC vs Android)',
    detail:
      'Selalu sebutkan game tujuan (GTA San Andreas, GTA V, GTA IV, atau Vice City) dan platformnya (PC Desktop atau Android Mobile). Jangan memasang file .asi PC ke folder Android.',
  },
  {
    number: '03',
    title: 'Wajib Backup Sebelum Modding',
    detail:
      'Selalu simpan salinan bersih folder game sebelum menimpa file. Gunakan ModLoader di GTA SA PC atau folder mods/ OpenIV di GTA V.',
  },
  {
    number: '04',
    title: 'Etika Global Chat & Komunitas Manusia',
    detail:
      'Loss Sentos Andreas bebas bot—semua chat berasal dari sesama pemain. Dilarang spam, promosi link phishing, atau berkata kasar/SARA.',
  },
  {
    number: '05',
    title: 'Semua Mod & Update Gratis untuk Publik',
    detail:
      'Semua panduan, arsip mod, dan catatan update terbuka gratis untuk semua orang tanpa biaya langganan.',
  },
];

const RulesView: React.FC<RulesViewProps> = ({ onNavigate, copy }) => {
  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-mono text-red-400">{copy.rules.kicker}</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-yellow-400">
            {copy.rules.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            {copy.rules.desc}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(ViewMode.GLOBAL_CHAT)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-yellow-400 text-slate-950 font-bold text-sm hover:bg-yellow-300 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          {copy.rules.openChatBtn}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Community Rules List */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <ShieldCheck className="w-4 h-4 text-yellow-400" />
          <h3>{copy.rules.rulesHeading}</h3>
        </div>
        <div className="divide-y divide-white/10 border border-white/10 rounded-xl bg-[#12151C]">
          {COMMUNITY_RULES.map((rule) => (
            <div key={rule.number} className="p-5 flex flex-col sm:flex-row gap-3 sm:gap-6">
              <span className="font-mono text-xs text-red-400 font-bold tabular-nums shrink-0 pt-0.5">
                {rule.number}.
              </span>
              <div className="space-y-1">
                <h4 className="text-base font-semibold text-yellow-400">{rule.title}</h4>
                <p className="text-sm text-slate-300 leading-relaxed">{rule.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Desktop vs Mobile Quick Comparison */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#12151C] border border-white/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Monitor className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-bold text-slate-100">Versi PC Desktop</h3>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li>• GTA SA / VC: wajib versi 1.0 + ASI Loader + SilentPatch + Open Limit Adjuster.</li>
            <li>• GTA V: gunakan ScriptHookV + OpenIV.asi + folder <span className="font-mono text-yellow-300">mods/</span> khusus Story Mode.</li>
            <li>• GTA IV: gunakan FusionFix + DXVK di folder <span className="font-mono text-yellow-300">plugins/</span> untuk frame rate stabil.</li>
            <li>• Script <span className="font-mono text-yellow-300">.cs</span> ditaruh di folder <span className="font-mono text-yellow-300">CLEO/</span>.</li>
          </ul>
        </div>

        <div className="bg-[#12151C] border border-white/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-red-400" />
            <h3 className="text-lg font-bold text-slate-100">Versi Android Mobile</h3>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li>• Gunakan AML (Android Mod Loader) untuk plugin <span className="font-mono text-red-300">.so</span> di folder <span className="font-mono text-red-300">mods/</span>.</li>
            <li>• Script CLEO mobile memakai ekstensi <span className="font-mono text-red-300">.csa</span> (auto) atau <span className="font-mono text-red-300">.csi</span> (menu swipe).</li>
            <li>• Tekstur mobil &amp; jalan diimport via TXD Tool + IMG Tool ke <span className="font-mono text-red-300">files/texdb/gta3/</span>.</li>
            <li>• Pasang Fastman92 Limit Adjuster untuk mencegah force close di Android 11–14.</li>
          </ul>
        </div>
      </section>

      {/* Common Crash Codes Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <h3>{copy.rules.crashHeading}</h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(ViewMode.GLOBAL_CHAT)}
            className="text-xs text-yellow-400 hover:text-yellow-300 inline-flex items-center gap-1"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Diskusikan di Global Chat
          </button>
        </div>

        <div className="overflow-x-auto border border-white/10 rounded-xl bg-[#12151C]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400 font-mono">
                <th className="py-3 px-4">Opcode</th>
                <th className="py-3 px-4">Penyebab Umum</th>
                <th className="py-3 px-4">Solusi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {GTA_SA_CRASH_CODES.map((row) => (
                <tr key={row.code} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-4 font-mono tabular-nums text-red-400 font-semibold whitespace-nowrap">
                    {row.code}
                  </td>
                  <td className="py-3.5 px-4 text-slate-200">{row.cause}</td>
                  <td className="py-3.5 px-4 text-slate-400">{row.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default RulesView;
