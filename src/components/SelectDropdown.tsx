import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface SelectDropdownProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  id?: string;
  ariaLabel?: string;
  placeholder?: string;
  align?: 'left' | 'right' | 'stretch';
  size?: 'sm' | 'md' | 'toolbar';
  className?: string;
  menuClassName?: string;
}

export function SelectDropdown<T extends string = string>({
  value,
  onChange,
  options,
  id,
  ariaLabel,
  placeholder = 'Select an option',
  align = 'stretch',
  size = 'md',
  className = '',
  menuClassName = '',
}: SelectDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((opt) => opt.value === value)
    )
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const generatedId = useId();
  const listboxId = `${generatedId}-listbox`;

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!isOpen) return;

    const selectedIdx = options.findIndex((opt) => opt.value === value);
    setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [isOpen, options, value]);

  useEffect(() => {
    if (!isOpen) return;
    const activeEl = optionRefs.current[highlightedIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const commitSelection = (nextValue: T) => {
    onChange(nextValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!isOpen) {
      if (
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
      ) {
        event.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (event.key === 'Escape' || event.key === 'Tab') {
      setIsOpen(false);
      if (event.key === 'Escape') {
        event.preventDefault();
        triggerRef.current?.focus();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % options.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const targetOption = options[highlightedIndex];
      if (targetOption) {
        commitSelection(targetOption.value);
      }
      return;
    }

    // Single-character type-ahead jump
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const char = event.key.toLowerCase();
      const startIndex = (highlightedIndex + 1) % options.length;
      for (let i = 0; i < options.length; i++) {
        const idx = (startIndex + i) % options.length;
        if (options[idx].label.toLowerCase().startsWith(char)) {
          setHighlightedIndex(idx);
          break;
        }
      }
    }
  };

  const heightClass =
    size === 'sm' ? 'h-10 text-xs' : size === 'toolbar' ? 'h-11 text-xs' : 'h-11 text-sm';
  const optionTextClass = size === 'md' ? 'text-sm' : 'text-xs';
  const alignClass =
    align === 'right'
      ? 'left-0 sm:left-auto sm:right-0 min-w-full w-max max-w-[calc(100vw-2rem)]'
      : align === 'left'
        ? 'left-0 min-w-full w-max max-w-[calc(100vw-2rem)]'
        : 'left-0 right-0 w-full';

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      className={`relative inline-block ${className}`}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2.5 rounded-lg border px-3.5 font-medium transition-all duration-150 cursor-pointer select-none whitespace-nowrap shadow-xs focus-visible:outline-none ${heightClass} ${
          isOpen
            ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/15 bg-white text-[#0A192F] dark:border-[#38BDF8] dark:ring-[#38BDF8]/20 dark:bg-[#0D1829] dark:text-white'
            : 'border-slate-200 bg-white text-[#0A192F] hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-700 dark:bg-[#0D1829] dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-[#111E33]'
        }`}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#1D4ED8] dark:text-[#38BDF8]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10 dark:border-slate-700 dark:bg-[#0D1829] dark:shadow-black/50 ${alignClass} ${menuClassName}`}
          >
            <div className="max-h-72 overflow-y-auto overscroll-contain space-y-0.5">
              {options.map((option, idx) => {
                const isSelected = option.value === value;
                const isHighlighted = idx === highlightedIndex;

                return (
                  <button
                    key={option.value}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => commitSelection(option.value)}
                    className={`flex w-full min-h-[42px] sm:min-h-[38px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${optionTextClass} ${
                      isSelected
                        ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8] dark:bg-[#1D4ED8]/25 dark:text-[#60A5FA]'
                        : isHighlighted
                          ? 'bg-[#F0F7FF] text-[#1D4ED8] dark:bg-[#1E3A8A]/35 dark:text-[#93C5FD]'
                          : 'font-medium text-[#0A192F] hover:bg-[#F0F7FF] hover:text-[#1D4ED8] dark:text-slate-200 dark:hover:bg-[#1E3A8A]/35 dark:hover:text-[#93C5FD]'
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
