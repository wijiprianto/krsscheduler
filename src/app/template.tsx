'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export default function RootTemplate({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="anim-page-enter min-h-full">
      {children}
    </div>
  );
}
