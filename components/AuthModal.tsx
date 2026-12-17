/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Mail, Lock, Eye, EyeOff, ShieldCheck, UserPlus, LogIn } from 'lucide-react';
import { AdminProfile, AdminStatusInfo } from '../types';
import { isSiteAdminEmail, registerWithEmail, signInWithEmail } from '../services/firebase';
import { AppCopy } from '../services/i18n';
import VerifiedOwnerBadge from './VerifiedOwnerBadge';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  isConnectingGoogle: boolean;
  adminStatus: AdminStatusInfo;
  onAdminAuthenticated: (token: string, profile: AdminProfile) => void;
  copy: AppCopy;
}

const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onGoogleSignIn,
  isConnectingGoogle,
  adminStatus,
  onAdminAuthenticated,
  copy,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const trimmedEmail = email.trim().toLowerCase();
  const isAdminCandidate = isSiteAdminEmail(trimmedEmail);
  const isFirstRunAdminClaim =
    isAdminCandidate && !adminStatus.envConfigured && !adminStatus.claimed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!trimmedEmail || !password) {
      setErrorMsg(copy.auth.missingFields);
      return;
    }

    setSubmitting(true);
    try {
      // Authorized Admin / Owner Web Login or First-Run Setup
      if (isAdminCandidate && mode === 'login') {
        const endpoint = isFirstRunAdminClaim ? '/api/admin/setup' : '/api/admin/login';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: trimmedEmail, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setErrorMsg(data?.error || copy.auth.invalidCreds);
          return;
        }
        if (data?.token && data?.admin) {
          onAdminAuthenticated(data.token, data.admin as AdminProfile);
          setPassword('');
          onClose();
          return;
        }
      }

      // Standard Email/Password Firebase Auth
      if (mode === 'register') {
        await registerWithEmail(trimmedEmail, password, displayName);
      } else {
        await signInWithEmail(trimmedEmail, password);
      }
      setPassword('');
      onClose();
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(copy.auth.emailProviderDisabled);
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setErrorMsg(copy.auth.invalidCreds);
      } else if (code === 'auth/email-already-in-use') {
        setErrorMsg(copy.auth.emailInUse);
      } else if (code === 'auth/weak-password') {
        setErrorMsg(copy.auth.weakPassword);
      } else {
        setErrorMsg(err?.message || copy.auth.invalidCreds);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={copy.auth.title}
    >
      <div
        className="w-full max-w-md rounded-xl bg-[#131826] border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-white/10 bg-[#161D2C] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-yellow-400 truncate">{copy.auth.title}</h2>
            <p className="text-xs text-slate-400 truncate">{copy.auth.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            aria-label={copy.settings.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* 1. Primary 1-Click Gmail (Google) Login */}
          <button
            type="button"
            disabled={isConnectingGoogle || submitting}
            onClick={async () => {
              setErrorMsg(null);
              await onGoogleSignIn();
              onClose();
            }}
            className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-100 text-slate-950 font-semibold text-sm transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            <span>{isConnectingGoogle ? copy.frameStudio.processing : copy.auth.googleBtn}</span>
          </button>

          <div className="relative flex items-center">
            <div className="flex-1 border-t border-white/10" />
            <span className="px-3 text-[11px] font-mono text-slate-400">
              {copy.auth.orDivider}
            </span>
            <div className="flex-1 border-t border-white/10" />
          </div>

          {/* 2. Email (Gmail) & Password Login / Register */}
          <div className="inline-flex w-full p-1 rounded-lg bg-[#0D111B] border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-yellow-400/15 text-yellow-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              {copy.auth.tabLogin}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-yellow-400/15 text-yellow-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              {copy.auth.tabRegister}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">{copy.auth.nameLabel}</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={60}
                  placeholder="Player GTA"
                  className="w-full bg-[#0D111B] border border-white/10 rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
                />
              </div>
            )}

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-slate-300">{copy.auth.emailLabel}</label>
                {isAdminCandidate && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-300">
                    <VerifiedOwnerBadge showLabel={true} label="Owner" size="xs" />
                  </span>
                )}
              </div>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@gmail.com"
                  className="w-full bg-[#0D111B] border border-white/10 rounded-lg pl-9 pr-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">{copy.auth.passwordLabel}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0D111B] border border-white/10 rounded-lg pl-9 pr-10 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isFirstRunAdminClaim && mode === 'login' && (
              <div className="p-3 rounded-lg bg-emerald-950/35 border border-emerald-500/35 text-xs text-emerald-200 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{copy.auth.firstRunAdminNote}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-950/45 border border-red-500/35 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-2.5 rounded-lg font-bold text-sm transition-colors disabled:opacity-50 ${
                isAdminCandidate && mode === 'login'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  : 'bg-yellow-400 hover:bg-yellow-300 text-slate-950'
              }`}
            >
              {submitting
                ? copy.frameStudio.processing
                : isFirstRunAdminClaim && mode === 'login'
                  ? copy.auth.claimAdminBtn
                  : mode === 'register'
                    ? copy.auth.registerBtn
                    : copy.auth.loginBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
