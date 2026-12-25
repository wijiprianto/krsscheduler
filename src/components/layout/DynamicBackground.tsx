'use client';

import { useEffect, useState, useRef } from 'react';
import {
  CustomBackgroundConfig,
  getActiveBgOwnerKey,
  getSavedBgMeta,
  loadLocalBgBlob,
} from '@/lib/backgroundStorage';

export function DynamicBackground() {
  const [config, setConfig] = useState<CustomBackgroundConfig>({
    type: 'default',
    url: '/images/bg-default.jpg',
    overlayOpacity: 0.15,
  });
  const [resolvedUrl, setResolvedUrl] = useState<string>('/images/bg-default.jpg');
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function syncBackground() {
      const owner = getActiveBgOwnerKey();
      const meta = getSavedBgMeta(owner);
      if (!mounted) return;
      setConfig(meta);

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      if (meta.type === 'default') {
        setResolvedUrl('/images/bg-default.jpg');
        return;
      }

      if (meta.isLocalFile) {
        try {
          const blob = await loadLocalBgBlob(owner);
          if (!mounted) return;
          if (blob) {
            const objUrl = URL.createObjectURL(blob);
            objectUrlRef.current = objUrl;
            setResolvedUrl(objUrl);
            return;
          }
        } catch {
          // fallback ke default jika blob gagal dibaca
        }
        setResolvedUrl(meta.cloudDataUrl || '/images/bg-default.jpg');
      } else {
        setResolvedUrl(meta.url || '/images/bg-default.jpg');
      }
    }

    syncBackground();

    const handleUpdate = () => syncBackground();
    window.addEventListener('krs-bg-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      mounted = false;
      window.removeEventListener('krs-bg-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const isVideo = config.type === 'video' && resolvedUrl !== '/images/bg-default.jpg';

  return (
    <>
      {isVideo ? (
        <video
          key={resolvedUrl}
          src={resolvedUrl}
          autoPlay
          loop
          muted
          playsInline
          className="pointer-events-none fixed inset-0 -z-20 h-full w-full object-cover anim-modal-backdrop"
        />
      ) : (
        <div
          className="pointer-events-none fixed inset-0 -z-20 bg-cover bg-center bg-no-repeat transition-all duration-500 anim-modal-backdrop"
          style={{ backgroundImage: `url('${resolvedUrl}')` }}
        />
      )}

      {/* Lapisan kontras kaca agar teks tetap nyaman dibaca */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 transition-opacity duration-300 anim-modal-backdrop"
        style={{
          background: `linear-gradient(to bottom, rgba(15, 23, 42, ${config.overlayOpacity}), rgba(255, 255, 255, 0.08), rgba(15, 23, 42, ${Math.min(0.8, config.overlayOpacity + 0.08)}))`,
        }}
      />
    </>
  );
}