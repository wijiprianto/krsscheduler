'use client';

import { useState, useEffect, useRef } from 'react';
import {
  X,
  Image as ImageIcon,
  Film,
  Sparkles,
  Upload,
  Link2,
  RotateCcw,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  CustomBackgroundConfig,
  CustomBgType,
  deleteLocalBgBlob,
  detectMediaTypeFromUrl,
  getActiveBgOwnerKey,
  getSavedBgMeta,
  loadLocalBgBlob,
  saveBgMeta,
  saveLocalBgBlob,
} from '@/lib/backgroundStorage';

interface CustomBgModalProps {
  open: boolean;
  onClose: () => void;
}

export function CustomBgModal({ open, onClose }: CustomBgModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewObjUrlRef = useRef<string | null>(null);

  const [tab, setTab] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [mediaType, setMediaType] = useState<CustomBgType>('default');
  const [previewUrl, setPreviewUrl] = useState('/images/bg-default.jpg');
  const [overlayOpacity, setOverlayOpacity] = useState(0.15);
  const [pendingBlob, setPendingBlob] = useState<Blob | null>(null);
  const [pendingFileName, setPendingFileName] = useState<string>('');
  const [isLocalFile, setIsLocalFile] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => {
      const owner = getActiveBgOwnerKey();
    const meta = getSavedBgMeta(owner);
    setMediaType(meta.type);
    setOverlayOpacity(meta.overlayOpacity ?? 0.15);
    setIsLocalFile(Boolean(meta.isLocalFile));
    setPendingFileName(meta.fileName || '');
    setPendingBlob(null);
    setErrorMsg(null);

    if (!meta.isLocalFile && meta.type !== 'default') {
      setUrlInput(meta.url);
      setPreviewUrl(meta.url);
      setTab('url');
    } else if (meta.isLocalFile) {
      setUrlInput('');
      setTab('upload');
      loadLocalBgBlob(owner).then((blob) => {
        if (blob) {
          if (previewObjUrlRef.current) URL.revokeObjectURL(previewObjUrlRef.current);
          const u = URL.createObjectURL(blob);
          previewObjUrlRef.current = u;
          setPreviewUrl(u);
        }
      });
    } else {
      setUrlInput('');
      setPreviewUrl('/images/bg-default.jpg');
    }

    return () => {
      if (previewObjUrlRef.current) {
        URL.revokeObjectURL(previewObjUrlRef.current);
        previewObjUrlRef.current = null;
      }
    };
    });
  }, [open]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Batas wajar 80MB agar browser tetap ringan
    if (file.size > 80 * 1024 * 1024) {
      setErrorMsg('Ukuran file maksimal 80 MB agar animasi background tetap mulus.');
      return;
    }

    const detected = detectMediaTypeFromUrl(file.name, file.type);
    if (!['image', 'gif', 'video'].includes(detected)) {
      setErrorMsg('Format tidak didukung. Pilih file Gambar (JPG/PNG/WebP), GIF, atau Video (MP4/WebM).');
      return;
    }

    if (previewObjUrlRef.current) {
      URL.revokeObjectURL(previewObjUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    previewObjUrlRef.current = objUrl;

    setPendingBlob(file);
    setPendingFileName(file.name);
    setIsLocalFile(true);
    setMediaType(detected);
    setPreviewUrl(objUrl);
  };

  const handleUrlPreview = (val: string) => {
    setUrlInput(val);
    setErrorMsg(null);
    const trimmed = val.trim();
    if (!trimmed) {
      setMediaType('default');
      setPreviewUrl('/images/bg-default.jpg');
      setIsLocalFile(false);
      return;
    }
    const detected = detectMediaTypeFromUrl(trimmed);
    setMediaType(detected);
    setPreviewUrl(trimmed);
    setIsLocalFile(false);
    setPendingBlob(null);
  };

  const handleApply = async () => {
    setSaving(true);
    setErrorMsg(null);
    const owner = getActiveBgOwnerKey();

    try {
      if (isLocalFile && pendingBlob) {
        await saveLocalBgBlob(owner, pendingBlob);

        let cloudDataUrl = '';
        if ((mediaType === 'image' || mediaType === 'gif') && pendingBlob.size <= 1.5 * 1024 * 1024) {
          cloudDataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => resolve('');
            reader.readAsDataURL(pendingBlob);
          });
        }

        const config: CustomBackgroundConfig = {
          type: mediaType,
          url: '',
          overlayOpacity,
          isLocalFile: true,
          fileName: pendingFileName,
          cloudDataUrl,
        };
        saveBgMeta(owner, config);
      } else if (isLocalFile && !pendingBlob) {
        // Hanya memperbarui slider kecerahan/overlay pada file lokal yang sudah tersimpan
        const prev = getSavedBgMeta(owner);
        saveBgMeta(owner, {
          ...prev,
          overlayOpacity,
        });
      } else if (!isLocalFile && urlInput.trim()) {
        await deleteLocalBgBlob(owner);
        const trimmed = urlInput.trim();
        const config: CustomBackgroundConfig = {
          type: detectMediaTypeFromUrl(trimmed),
          url: trimmed,
          overlayOpacity,
          isLocalFile: false,
        };
        saveBgMeta(owner, config);
      } else {
        // Hanya update overlay pada default background
        const prev = getSavedBgMeta(owner);
        saveBgMeta(owner, {
          ...prev,
          overlayOpacity,
        });
      }

      setSaving(false);
      onClose();
    } catch {
      setSaving(false);
      setErrorMsg('Gagal menyimpan background ke penyimpanan lokal browser.');
    }
  };

  const handleResetDefault = async () => {
    const owner = getActiveBgOwnerKey();
    await deleteLocalBgBlob(owner);
    const defaultCfg: CustomBackgroundConfig = {
      type: 'default',
      url: '/images/bg-default.jpg',
      overlayOpacity: 0.15,
      isLocalFile: false,
    };
    saveBgMeta(owner, defaultCfg);
    setMediaType('default');
    setPreviewUrl('/images/bg-default.jpg');
    setUrlInput('');
    setPendingBlob(null);
    setPendingFileName('');
    setIsLocalFile(false);
    setOverlayOpacity(0.15);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-md anim-modal-backdrop">
      <div className="adv-glass-card w-full max-w-lg rounded-[30px] p-6 anim-section-in anim-stagger-1">
        <div className="mb-4 flex items-center justify-between border-b border-white/75 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="adv-glass-btn-primary flex h-9 w-9 items-center justify-center rounded-xl">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Custom Background Tema
              </h2>
              <p className="text-[11px] font-medium text-slate-600">
                Mendukung Gambar (JPG/PNG/WebP), GIF Animasi, dan Video Loop (MP4/WebM)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="adv-glass-btn rounded-xl p-1.5 text-slate-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Preview Box */}
        <div className="relative mb-4 h-40 w-full overflow-hidden rounded-2xl border border-white/85 bg-slate-900/20 shadow-inner">
          {mediaType === 'video' ? (
            <video
              key={previewUrl}
              src={previewUrl}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className="h-full w-full bg-cover bg-center"
              style={{ backgroundImage: `url('${previewUrl}')` }}
            />
          )}

          <div
            className="absolute inset-0"
            style={{ backgroundColor: `rgba(15, 23, 42, ${overlayOpacity})` }}
          />

          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-2.5 py-0.5 text-[10px] font-bold text-slate-800 backdrop-blur-md">
            {mediaType === 'video' ? (
              <>
                <Film className="h-3 w-3 text-blue-600" />
                <span>Video Loop</span>
              </>
            ) : mediaType === 'gif' ? (
              <>
                <Sparkles className="h-3 w-3 text-indigo-600" />
                <span>GIF Animasi</span>
              </>
            ) : (
              <>
                <ImageIcon className="h-3 w-3 text-emerald-600" />
                <span>{mediaType === 'default' ? 'Background Bawaan' : 'Gambar Statis'}</span>
              </>
            )}
          </div>

          <div className="adv-glass-tile absolute right-3 bottom-3 left-3 rounded-xl px-3 py-2 text-[11px] font-semibold text-slate-900">
            Preview keterbacaan kartu kaca di atas background pilihanmu
          </div>
        </div>

        {/* Switch Sumber: Upload Lokal vs Link URL */}
        <div className="mb-3 grid grid-cols-2 gap-2 rounded-2xl border border-white/75 bg-white/35 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab('upload')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 transition ${
              tab === 'upload'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Unggah dari Perangkat</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('url')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 transition ${
              tab === 'url'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>Tempel Link URL</span>
          </button>
        </div>

        {tab === 'upload' ? (
          <div className="mb-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,image/gif,video/mp4,video/webm,video/quicktime"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="adv-glass-input flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-dashed py-5 text-center transition hover:bg-white/75"
            >
              <Upload className="h-5 w-5 text-blue-600" />
              <span className="text-xs font-bold text-slate-800">
                {pendingFileName || 'Klik untuk pilih Gambar, GIF, atau Video'}
              </span>
              <span className="text-[10px] font-medium text-slate-500">
                JPG, PNG, WebP, GIF, MP4, WebM (Maks. 80 MB)
              </span>
            </button>
          </div>
        ) : (
          <div className="mb-4 text-xs">
            <label className="mb-1 block font-semibold text-slate-700">
              URL Gambar / GIF / Video langsung (.jpg, .gif, .mp4, .webm)
            </label>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => handleUrlPreview(e.target.value)}
              placeholder="https://contoh.com/wallpaper-anime.mp4"
              className="adv-glass-input w-full rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        )}

        {/* Slider Redup Overlay agar teks selalu terbaca */}
        <div className="adv-glass-tile mb-4 rounded-2xl p-3 text-xs">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-semibold text-slate-700">
              Tingkat Redup Lapisan (Kontras Teks)
            </span>
            <span className="rounded-full bg-white/70 px-2 py-0.5 text-[11px] font-bold text-blue-700 tabular-nums">
              {Math.round(overlayOpacity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.05}
            max={0.7}
            step={0.05}
            value={overlayOpacity}
            onChange={(e) => setOverlayOpacity(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>

        {errorMsg && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-rose-300/70 bg-rose-500/15 p-2.5 text-[11px] font-medium text-rose-900">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={handleResetDefault}
            className="adv-glass-btn flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-white/80"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Default</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="adv-glass-btn rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleApply}
              className="adv-glass-btn-primary flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{saving ? 'Menyimpan...' : 'Terapkan Background'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}