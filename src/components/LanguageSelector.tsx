import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { LANGUAGE_LIST, LanguageCode, LanguagePack } from '../data/saathiContent';
import { ChevronsUpDownIcon, TranslateIcon } from './Icons';

interface LanguageSelectorProps {
  currentLanguage: LanguagePack;
  onSelectLanguage: (code: LanguageCode, event?: React.MouseEvent<HTMLButtonElement>) => void;
  onOpenDropdown?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export function LanguageSelector({
  currentLanguage,
  onSelectLanguage,
  onOpenDropdown,
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative" data-telemetry-zone="language_selector">
      <button
        type="button"
        data-telemetry-interactive="true"
        data-telemetry-zone="language_selector"
        onClick={(e) => {
          const next = !open;
          setOpen(next);
          if (next) {
            onOpenDropdown?.(e);
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select language, current language ${currentLanguage.label}`}
        className="inline-flex h-[40px] min-w-[128px] cursor-pointer items-center justify-between gap-[8px] rounded-full border border-[#EEEEEE] bg-white px-[13px] text-[14.5px] font-medium text-[#201E22] transition-colors duration-150 hover:border-[#DCDCE2] hover:bg-[#FCFCFD] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6929C4]"
      >
        <span className="inline-flex items-center gap-[8px] whitespace-nowrap">
          <TranslateIcon className="h-[19px] w-[19px] shrink-0" />
          <span className="leading-none">{currentLanguage.label}</span>
        </span>
        <ChevronsUpDownIcon className="h-[14px] w-[14px] shrink-0" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose language"
          data-telemetry-interactive="true"
          className="absolute right-0 top-[46px] z-40 max-h-[320px] w-[176px] overflow-y-auto rounded-[16px] border border-[#E8E8EC] bg-white py-[6px] shadow-[0_12px_32px_rgba(32,30,34,0.12)]"
        >
          {LANGUAGE_LIST.map((lang) => {
            const isSelected = lang.code === currentLanguage.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                data-telemetry-interactive="true"
                data-telemetry-zone="language_selector"
                aria-selected={isSelected}
                onClick={(e) => {
                  onSelectLanguage(lang.code, e);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between px-[14px] py-[10px] text-left text-[13.5px] transition-colors ${
                  isSelected
                    ? 'bg-[#F4EFFE] font-semibold text-[#6929C4]'
                    : 'font-medium text-[#201E22] hover:bg-[#F6F6F8]'
                }`}
              >
                <span className="whitespace-nowrap">{lang.nativeLabel}</span>
                {isSelected && <Check className="h-[15px] w-[15px] shrink-0 text-[#6929C4]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
