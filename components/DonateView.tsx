/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Heart, Copy, Check, ExternalLink, Wallet, Edit3, Save } from 'lucide-react';
import { CreatorSupportConfig } from '../types';
import { saveCreatorSupport, isSiteAdminEmail } from '../services/firebase';
import { AppCopy } from '../services/i18n';
import VerifiedOwnerBadge from './VerifiedOwnerBadge';

interface DonateViewProps {
  supportConfig: CreatorSupportConfig;
  user: User | null;
  isOwnerOrAdmin?: boolean;
  onConnectGoogle?: () => void;
  copy: AppCopy;
}

const DonateView: React.FC<DonateViewProps> = ({
  supportConfig,
  user,
  isOwnerOrAdmin = false,
  onConnectGoogle,
  copy,
}) => {
  const [copiedDana, setCopiedDana] = useState(false);
  const [editing, setEditing] = useState(false);
  const [danaNumber, setDanaNumber] = useState(supportConfig.danaNumber);
  const [danaHolder, setDanaHolder] = useState(supportConfig.danaHolder);
  const [giftUrl, setGiftUrl] = useState(supportConfig.giftUrl);
  const [giftLabel, setGiftLabel] = useState(supportConfig.giftLabel);
  const [thankYouNote, setThankYouNote] = useState(supportConfig.thankYouNote);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    setDanaNumber(supportConfig.danaNumber);
    setDanaHolder(supportConfig.danaHolder);
    setGiftUrl(supportConfig.giftUrl);
    setGiftLabel(supportConfig.giftLabel);
    setThankYouNote(supportConfig.thankYouNote);
  }, [supportConfig]);

  const hasFirebaseOwnerAuth = Boolean(
    user && user.emailVerified && isSiteAdminEmail(user.email)
  );
  const isOwner = Boolean(hasFirebaseOwnerAuth || isOwnerOrAdmin);

  const hasValidDanaNumber = Boolean(
    supportConfig.danaNumber &&
      !supportConfig.danaNumber.toLowerCase().includes('belum diatur')
  );

  const handleCopyDana = async () => {
    if (!hasValidDanaNumber) return;
    try {
      await navigator.clipboard.writeText(supportConfig.danaNumber);
      setCopiedDana(true);
      setTimeout(() => setCopiedDana(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasFirebaseOwnerAuth) {
      setSaveFeedback(
        'Hubungkan juga akun Google Owner/Admin kamu agar perubahan DANA tersimpan ke cloud.'
      );
      if (onConnectGoogle) onConnectGoogle();
      return;
    }
    setSaving(true);
    setSaveFeedback(null);
    try {
      await saveCreatorSupport({
        danaNumber,
        danaHolder,
        giftUrl,
        giftLabel,
        thankYouNote,
      });
      setEditing(false);
      setSaveFeedback('Pengaturan DANA & Link Donasi berhasil disimpan ke server.');
    } catch (err: any) {
      setSaveFeedback(err?.message || 'Gagal menyimpan pengaturan donasi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <p className="text-xs font-mono text-red-400">{copy.donate.kicker}</p>
            {isOwner && <VerifiedOwnerBadge showLabel={true} label="Owner" size="xs" />}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-yellow-400">
            {copy.donate.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {supportConfig.thankYouNote}
          </p>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#161D2C] hover:bg-white/10 border border-emerald-400/45 text-xs font-semibold text-emerald-300 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Edit3 className="w-3.5 h-3.5" />
            {editing ? copy.donate.closeEditorBtn : copy.donate.editBtn}
          </button>
        )}
      </div>

      {saveFeedback && (
        <div className="p-3.5 rounded-lg bg-[#12151C] border border-yellow-400/40 text-xs text-yellow-300">
          {saveFeedback}
        </div>
      )}

      {editing && isOwner && (
        <form
          onSubmit={handleSave}
          className="bg-[#12151C] border border-yellow-400/30 rounded-xl p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-slate-100">Edit Info DANA &amp; Link Gift</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Nomor DANA</label>
              <input
                type="text"
                maxLength={40}
                value={danaNumber}
                onChange={(e) => setDanaNumber(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3.5 py-2 text-sm font-mono text-slate-100 focus:outline-none focus:border-yellow-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Nama Akun DANA</label>
              <input
                type="text"
                required
                maxLength={80}
                value={danaHolder}
                onChange={(e) => setDanaHolder(e.target.value)}
                placeholder="Nama penerima DANA"
                className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-yellow-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">
                Link Donasi / Gift (https://)
              </label>
              <input
                type="url"
                maxLength={300}
                value={giftUrl}
                onChange={(e) => setGiftUrl(e.target.value)}
                placeholder="https://saweria.co/... atau https://link.dana.id/..."
                className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3.5 py-2 text-sm font-mono text-slate-100 focus:outline-none focus:border-yellow-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Label Tombol Gift</label>
              <input
                type="text"
                required
                maxLength={60}
                value={giftLabel}
                onChange={(e) => setGiftLabel(e.target.value)}
                className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-300">Pesan Dukungan</label>
            <textarea
              rows={2}
              maxLength={400}
              value={thankYouNote}
              onChange={(e) => setThankYouNote(e.target.value)}
              className="w-full bg-[#090A0F] border border-white/10 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-yellow-400"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/10"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-semibold text-xs transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Menyimpan...' : 'Simpan Donasi'}
            </button>
          </div>
        </form>
      )}

      {/* Main DANA & Gift Link Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* DANA Transfer Card */}
        <section className="bg-[#12151C] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-lg bg-yellow-400/10 border border-yellow-400/25 text-yellow-400">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-100">{copy.donate.danaCardTitle}</h3>
                  <p className="text-xs text-slate-400">{copy.donate.danaCardSub}</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#0E131D] border border-white/10 space-y-2">
              <div className="text-xs text-slate-400">{copy.donate.danaNumberLabel}</div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-lg sm:text-xl font-mono font-bold tabular-nums text-yellow-400 break-all">
                  {supportConfig.danaNumber || 'Belum diatur'}
                </span>
                {hasValidDanaNumber && (
                  <button
                    type="button"
                    onClick={handleCopyDana}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-semibold text-xs transition-colors shrink-0"
                  >
                    {copiedDana ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        {copy.donate.copiedBtn}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        {copy.donate.copyBtn}
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="text-xs text-slate-300">
                {copy.donate.holderLabel}{' '}
                <span className="font-semibold text-slate-100">{supportConfig.danaHolder}</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 space-y-1 border-t border-white/10 pt-4">
            <p>1. Buka aplikasi DANA lalu pilih menu Kirim.</p>
            <p>2. Tempel nomor di atas dan pastikan nama penerima sesuai.</p>
            <p>3. Sampaikan salam kamu di Global Chat setelah mengirim gift.</p>
          </div>
        </section>

        {/* External Gift Link Card */}
        <section className="bg-[#12151C] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">{copy.donate.giftCardTitle}</h3>
                <p className="text-xs text-slate-400">{copy.donate.giftCardSub}</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              Selain DANA langsung, kamu juga bisa kirim gift atau pesan dukungan lewat link donasi resmi berikut untuk membantu biaya server dan update mod gratis untuk semua game GTA.
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10">
            {supportConfig.giftUrl && /^https:\/\//i.test(supportConfig.giftUrl) ? (
              <a
                href={supportConfig.giftUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition-colors"
              >
                <span>{supportConfig.giftLabel || 'Kirim Gift / Donasi'}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <div className="p-3.5 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-slate-400">
                {isOwner
                  ? 'Klik tombol "Atur DANA & Link Donasi" di kanan atas untuk menempelkan link DANA/Saweria/Trakteer kamu.'
                  : 'Link donasi eksternal belum ditambahkan oleh creator. Gunakan transfer DANA di sebelah kiri untuk mendukung.'}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default DonateView;
