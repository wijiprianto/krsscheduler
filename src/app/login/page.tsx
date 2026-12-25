'use client';



import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  CalendarDays,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Check,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      if (session?.user) {
        router.replace('/');
      }
    });
  }, [router]);

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg('Konfigurasi Supabase belum terdeteksi.');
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
      setErrorMsg('Konfigurasi Supabase belum terdeteksi.');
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
        router.replace('/');
      } else {
        setInfoMsg(
          'Akun berhasil dibuat! Silakan cek email untuk verifikasi atau langsung masuk.'
        );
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

      router.replace('/');
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="adv-glass-card grid w-full max-w-[1040px] animate-[fadeSlideUp_0.55s_ease-out] grid-cols-1 overflow-hidden rounded-[34px] p-3 lg:h-[660px] lg:grid-cols-12 lg:p-4 anim-section-in anim-stagger-1">
        {/* PANEL KIRI: Glassmorphism Showcase & Value Proposition */}
        <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[26px] border border-white/80 bg-gradient-to-br from-white/75 via-sky-50/60 to-blue-100/65 p-7 shadow-inner lg:col-span-6 lg:h-full lg:p-9">
          {/* Ornamen Bola Cahaya Kaca Lembut */}
          <div className="pointer-events-none absolute -top-16 -left-12 h-64 w-64 rounded-full bg-white/80 blur-2xl" />
          <div className="pointer-events-none absolute top-1/3 -right-10 h-44 w-44 rounded-full bg-gradient-to-br from-blue-500/45 to-indigo-600/35 blur-xl" />
          <div className="pointer-events-none absolute bottom-20 -left-10 h-32 w-32 rounded-full bg-blue-500/30 blur-xl" />
          <div className="pointer-events-none absolute -bottom-16 right-8 h-56 w-56 rounded-full bg-sky-200/70 blur-2xl" />

          {/* Header Brand */}
          <div className="relative z-10 flex items-center gap-2.5">
            <div className="adv-glass-btn-primary flex h-9 w-9 items-center justify-center rounded-xl shadow-md">
              <CalendarDays className="h-4.5 w-4.5" />
            </div>
            <span className="text-sm font-extrabold tracking-tight text-slate-900">
              Cadence
            </span>
          </div>

          {/* Copy Utama & Kartu Informasi Bawah */}
          <div className="relative z-10 space-y-5">
            <div className="space-y-2.5">
              <h2 className="text-xl leading-snug font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Kendalikan jadwal KRS kuliahmu, satu semester penuh.
              </h2>
              <div className="space-y-1 text-xs leading-relaxed font-medium text-slate-600">
                <p>Data jadwal &amp; IPK tersimpan privat dengan isolasi 1 akun = 1 data.</p>
                <p>Otomatis menyusun kombinasi kelas bebas bentrok dalam hitungan detik.</p>
                <p>Sinkron cloud aman antar perangkat kapan saja kamu membutuhkannya.</p>
              </div>
            </div>

            {/* Kartu Highlight Bawah bergaya Glass Tile */}
            <div className="adv-glass-tile flex items-center gap-3.5 rounded-2xl p-3.5">
              <div className="flex -space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-blue-500 to-indigo-600 text-[10px] font-bold text-white shadow-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-emerald-500 to-teal-600 text-[10px] font-bold text-white shadow-xs">
                  <Check className="h-3.5 w-3.5" />
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-sky-500 to-cyan-600 text-[10px] font-bold text-white shadow-xs">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">
                  Anti-Bentrok &amp; Simulasi Cum Laude
                </p>
                <p className="truncate text-[11px] font-medium text-slate-600">
                  Impor CSV/Excel, atur preferensi hari libur, &amp; bagikan jadwal.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* PANEL KANAN: Form Masuk / Daftar Bersih */}
        <div className="flex h-full flex-col justify-center px-5 py-6 sm:px-10 lg:col-span-6 lg:px-12">
          <div className="mx-auto w-full max-w-[360px]">
            {/* Logo & Heading Tengah */}
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="adv-glass-btn-primary mb-3 flex h-11 w-11 items-center justify-center rounded-2xl shadow-md">
                <CalendarDays className="h-5 w-5" />
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                {mode === 'login'
                  ? 'Selamat Datang di Cadence'
                  : 'Buat Akun Cadence'}
              </h1>
              <p className="mt-1 text-xs font-medium text-slate-600">
                {mode === 'login'
                  ? 'Masuk ke akunmu untuk membuka jadwal & simulasi SKS'
                  : 'Daftarkan akunmu untuk mulai menyusun KRS anti-bentrok'}
              </p>
            </div>

            {/* Tombol OAuth Google */}
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="adv-glass-btn flex w-full items-center justify-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-800 shadow-sm transition hover:scale-[1.01] hover:bg-white/80 disabled:opacity-50"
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
              <span>
                {mode === 'login'
                  ? 'Masuk dengan Google'
                  : 'Daftar dengan Google'}
              </span>
            </button>

            <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-slate-500">
              <div className="h-px flex-1 bg-white/80" />
              <span>Atau</span>
              <div className="h-px flex-1 bg-white/80" />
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
                      placeholder="Masukkan nama lengkap"
                      className="adv-glass-input w-full rounded-xl py-2.5 pr-3 pl-9 outline-none focus:ring-2 focus:ring-blue-500/40"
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
                    placeholder="Masukkan email kamu"
                    className="adv-glass-input w-full rounded-xl py-2.5 pr-3 pl-9 outline-none focus:ring-2 focus:ring-blue-500/40"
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
                    className="adv-glass-input w-full rounded-xl py-2.5 pr-3 pl-9 outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="adv-glass-btn-primary mt-2 flex w-full items-center justify-center rounded-2xl py-2.5 text-xs font-bold transition hover:scale-[1.01] disabled:opacity-50"
              >
                {loading
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'Masuk ke Akun'
                    : 'Buat Akun'}
              </button>
            </form>

            <div className="mt-4 text-center text-[11px] font-medium text-slate-600">
              {mode === 'login' ? (
                <>
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className="font-bold text-blue-700 hover:underline"
                  >
                    Buat akun baru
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
                      setInfoMsg(null);
                    }}
                    className="font-bold text-blue-700 hover:underline"
                  >
                    Masuk di sini
                  </button>
                </>
              )}
            </div>

            <p className="mt-5 text-center text-[10px] leading-relaxed text-slate-500">
              Kami hanya menyimpan data akademik yang kamu masukkan.{' '}
              <span className="font-semibold text-blue-700">
                100% privat per akun.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}