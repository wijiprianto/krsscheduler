'use client';

import React, { useState, useRef, useEffect, useLayoutEffect, Children, isValidElement } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

export interface GlassSelectOption {
  value: string | number;
  label: string;
}

interface GlassSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value'> {
  value?: string | number;
  onChange?: (e: { target: { value: string } }) => void;
  options?: GlassSelectOption[];
  placeholder?: string;
  children?: React.ReactNode;
}

function extractText(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return extractText(props.children);
  }
  return '';
}

export function GlassSelect({
  value,
  onChange,
  options,
  placeholder = 'Pilih...',
  className = '',
  disabled = false,
  children,
}: GlassSelectProps) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({
    position: 'fixed',
    visibility: 'hidden',
  });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const parsedOptions: GlassSelectOption[] = options ? [...options] : [];
  if (!options && children) {
    Children.forEach(children, (child) => {
      if (isValidElement(child) && child.type === 'option') {
        const props = child.props as { value?: string | number; children?: React.ReactNode };
        const optLabel = extractText(props.children);
        const optVal = props.value !== undefined ? props.value : optLabel;
        parsedOptions.push({ value: optVal, label: optLabel });
      }
    });
  }

  const selectedOption = parsedOptions.find((o) => String(o.value) === String(value));

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const viewportHeight = document.documentElement.clientHeight;
    const viewportWidth = document.documentElement.clientWidth;
    const margin = 12;
    const gap = 6;
    const hardCap = 280;

    const spaceBelow = Math.max(0, viewportHeight - rect.bottom - margin - gap);
    const spaceAbove = Math.max(0, rect.top - margin - gap);
    const naturalHeight = menuRef.current ? menuRef.current.scrollHeight + 4 : hardCap;

    // Jika ruang bawah tidak muat seluruh daftar & ruang atas lebih lega, buka ke atas
    const openUpward = spaceBelow < Math.min(naturalHeight, hardCap) && spaceAbove > spaceBelow;
    const availableSpace = openUpward ? spaceAbove : spaceBelow;
    const finalMaxHeight = Math.max(80, Math.min(hardCap, availableSpace));

    const menuWidth = Math.max(rect.width, 64);
    const clampedLeft = Math.max(margin, Math.min(rect.left, viewportWidth - menuWidth - margin));

    setMenuStyle({
      position: 'fixed',
      left: clampedLeft,
      width: menuWidth,
      maxHeight: finalMaxHeight,
      ...(openUpward
        ? { bottom: viewportHeight - rect.top + gap, top: 'auto' }
        : { top: rect.bottom + gap, bottom: 'auto' }),
      visibility: 'visible',
      background: 'rgba(255, 255, 255, 0.62)',
      backdropFilter: 'blur(24px) saturate(165%)',
      WebkitBackdropFilter: 'blur(24px) saturate(165%)',
      boxShadow:
        '0 14px 36px -6px rgba(15, 23, 42, 0.18), inset 0 1px 0 0 rgba(255, 255, 255, 0.9)',
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const raf = requestAnimationFrame(() => updatePosition());
    return () => cancelAnimationFrame(raf);
  }, [open, parsedOptions.length]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [open]);

  const handleSelect = (val: string | number) => {
    if (disabled) return;
    onChange?.({ target: { value: String(val) } });
    setOpen(false);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center justify-between gap-2 text-left transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-700 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            open ? 'rotate-180 text-blue-600' : ''
          }`}
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={menuStyle}
            className="anim-dropdown-in z-[9999] overflow-y-auto overscroll-contain rounded-2xl border border-white/85 p-1.5"
          >
            <div className="flex flex-col gap-0.5">
              {parsedOptions.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`block w-full whitespace-nowrap rounded-xl px-2 py-1.5 text-center text-xs transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isSelected
                        ? 'bg-blue-600/85 font-bold text-white shadow-2xs'
                        : 'font-semibold text-slate-800 hover:bg-white/65 hover:text-slate-950'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}