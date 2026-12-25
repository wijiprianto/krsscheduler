'use client';

import { useState } from 'react';
import { X, Mail, Lock, User, LogIn, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg('Konfigurasi Supabase belum terdeteksi. Pastikan .env.local sudah diisi dan server di-restart.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg('Konfigurasi Supabase belum terdeteksi. Pastikan .env.local sudah diisi dan server di-restart.');
      return;
    }

    setLoading(true);

    if (mode === 'register') {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim() || email.split('@')[0],
          },
        },
      });
      setLoading(false);

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.session) {
        onSuccess?.();
        onClose();
      } else {
        setInfoMsg('Pendaftaran berhasil! Cek inbox email kamu untuk konfirmasi, atau langsung masuk jika verifikasi email dinonaktifkan.');
        setMode('login');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setLoading(false);

      if (error) {
        setErrorMsg('Email atau kata sandi salah, atau akun belum terkonfirmasi.');
        return;
      }

      onSuccess?.();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-md anim-modal-backdrop">
      <div className="adv-glass-card w-full max-w-md rounded-[28px] p-6 anim-section-in anim-stagger-1">
        <div className="mb-4 flex items-center justify-between border-b border-white/75 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {mode === 'login' ? 'Masuk ke Akun Cadence' : 'Daftar Akun Baru'}
            </h2>
            <p className="text-[11px] font-medium text-slate-600">
              Simpan jadwal kuliah &amp; riwayat IPK secara otomatis di cloud
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="adv-glass-btn rounded-xl p-1.5 text-slate-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-white/90 bg-white/80 px-4 py-2.5 text-xs font-bold text-slate-800 shadow-sm transition hover:bg-white disabled:opacity-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Lanjutkan dengan Google</span>
        </button>

        <div className="my-4 flex items-center gap-3 text-[11px] text-slate-500">
          <div className="h-px flex-1 bg-white/75" />
          <span>atau dengan email</span>
          <div className="h-px flex-1 bg-white/75" />
        </div>

        {errorMsg && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-rose-300/70 bg-rose-500/15 p-2.5 text-[11px] font-medium text-rose-900">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-emerald-300/70 bg-emerald-500/15 p-2.5 text-[11px] font-medium text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleEmailSubmit} className="space-y-3 text-xs">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama mahasiswa..."
                  className="adv-glass-input w-full rounded-xl py-2 pr-3 pl-9"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@student.telkomuniversity.ac.id"
                className="adv-glass-input w-full rounded-xl py-2 pr-3 pl-9"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-500" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="adv-glass-input w-full rounded-xl py-2 pr-3 pl-9"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="adv-glass-btn-primary mt-1 flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-bold disabled:opacity-50"
          >
            {mode === 'login' ? (
              <>
                <LogIn className="h-3.5 w-3.5" />
                <span>{loading ? 'Memproses...' : 'Masuk Sekarang'}</span>
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5" />
                <span>{loading ? 'Mendaftarkan...' : 'Buat Akun Baru'}</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-4 text-center text-[11px] text-slate-600">
          {mode === 'login' ? (
            <>
              Belum punya akun?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                }}
                className="font-bold text-blue-700 hover:underline"
              >
                Daftar akun baru
              </button>
            </>
          ) : (
            <>
              Sudah punya akun?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className="font-bold text-blue-700 hover:underline"
              >
                Masuk di sini
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}