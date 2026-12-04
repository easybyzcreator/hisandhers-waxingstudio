import React, { useState, useEffect, useRef } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  formatISOToMMDDYYYY,
  getTodayInSouthCarolina,
  parseAnyDateToISO
} from '../lib/dateTime';
import { cn } from '../lib/utils';

interface USDateInputProps {
  value?: string;
  onChange: (isoDate: string) => void;
  minDate?: string;
  placeholder?: string;
  className?: string;
  accentColor?: string;
  required?: boolean;
  compact?: boolean;
  lang?: 'pt' | 'en' | 'es' | string;
}

export default function USDateInput({
  value = '',
  onChange,
  minDate,
  placeholder = 'MM/DD/YYYY',
  className,
  accentColor = '#000000',
  required = false,
  compact = false,
  lang = 'pt'
}: USDateInputProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const normalizedValue = parseAnyDateToISO(value);
  const [textValue, setTextValue] = useState<string>(() =>
    normalizedValue ? formatISOToMMDDYYYY(normalizedValue) : ''
  );
  const [isOpen, setIsOpen] = useState(false);

  const todayISO = getTodayInSouthCarolina();
  const initialRefISO = normalizedValue || minDate || todayISO;
  const [viewYear, setViewYear] = useState<number>(() => parseInt(initialRefISO.split('-')[0], 10));
  const [viewMonth, setViewMonth] = useState<number>(() => parseInt(initialRefISO.split('-')[1], 10) - 1);

  useEffect(() => {
    const iso = parseAnyDateToISO(value);
    if (iso) {
      setTextValue(formatISOToMMDDYYYY(iso));
      const [y, m] = iso.split('-').map(Number);
      setViewYear(y);
      setViewMonth(m - 1);
    } else if (!value) {
      setTextValue('');
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const validateAndCommit = (mmddyyyy: string) => {
    if (mmddyyyy.length !== 10) {
      if (mmddyyyy.length === 0) onChange('');
      return;
    }
    const [mStr, dStr, yStr] = mmddyyyy.split('/');
    const m = parseInt(mStr, 10);
    const d = parseInt(dStr, 10);
    const y = parseInt(yStr, 10);
    if (!m || !d || !y || m < 1 || m > 12 || y < 1900 || y > 2100) return;

    const maxDay = new Date(y, m, 0).getDate();
    if (d < 1 || d > maxDay) return;

    const iso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (minDate && iso < minDate) {
      return;
    }
    onChange(iso);
    setViewYear(y);
    setViewMonth(m - 1);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let digits = e.target.value.replace(/\D/g, '').slice(0, 8);
    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    setTextValue(formatted);

    if (digits.length === 0) {
      onChange('');
    } else if (digits.length === 8) {
      validateAndCommit(formatted);
    } else if (normalizedValue) {
      // Clear bound ISO until full valid date is re-entered
      onChange('');
    }
  };

  const monthNames =
    lang === 'en'
      ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      : lang === 'es'
      ? ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
      : ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

  const weekHeaders =
    lang === 'en'
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const selectDay = (dayNum: number) => {
    const iso = `${String(viewYear).padStart(4, '0')}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    if (minDate && iso < minDate) return;
    setTextValue(formatISOToMMDDYYYY(iso));
    onChange(iso);
    setIsOpen(false);
  };

  const todayLabel = lang === 'en' ? 'Today' : lang === 'es' ? 'Hoy' : 'Hoje';
  const clearLabel = lang === 'en' ? 'Clear' : lang === 'es' ? 'Limpiar' : 'Limpar';

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <input
          type="text"
          inputMode="numeric"
          required={required}
          placeholder={placeholder}
          maxLength={10}
          value={textValue}
          onChange={handleTextChange}
          onFocus={() => setIsOpen(true)}
          className={cn(
            'w-full rounded-xl border border-gray-300 bg-white text-black outline-none transition-all',
            compact ? 'py-2 pl-3 pr-8 text-xs' : 'p-3 pr-10 text-sm',
            className
          )}
          style={{ '--tw-ring-color': accentColor } as any}
        />
        {textValue && !required && (
          <button
            type="button"
            onClick={() => {
              setTextValue('');
              onChange('');
            }}
            title={clearLabel}
            className="absolute right-8 p-1 text-neutral-400 hover:text-black cursor-pointer"
          >
            <X size={13} />
          </button>
        )}
        <button
          type="button"
          onClick={() => setIsOpen(o => !o)}
          className="absolute right-2.5 p-1 text-neutral-500 hover:text-black cursor-pointer"
          title="Calendário (MM/DD/YYYY)"
        >
          <CalendarIcon size={compact ? 14 : 17} />
        </button>
      </div>

      {isOpen && (
        <div className="absolute left-0 sm:left-auto sm:right-0 z-[120] mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-neutral-200 p-4 text-neutral-900">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-700 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="text-center">
              <div className="font-bold text-sm text-neutral-900">
                {monthNames[viewMonth]} {viewYear}
              </div>
              <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                MM/DD/YYYY
              </div>
            </div>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-700 cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {weekHeaders.map(d => (
              <div key={d} className="text-center text-[10px] font-bold text-neutral-400 py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = `${String(viewYear).padStart(4, '0')}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const isDisabled = Boolean(minDate && iso < minDate);
              const isSelected = normalizedValue === iso;
              const isToday = todayISO === iso;

              return (
                <button
                  key={dayNum}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => selectDay(dayNum)}
                  className={cn(
                    'h-8 w-8 mx-auto rounded-lg text-xs font-bold flex items-center justify-center transition-all',
                    isDisabled
                      ? 'text-neutral-300 cursor-not-allowed'
                      : isSelected
                      ? 'bg-black !text-white shadow-sm cursor-pointer'
                      : isToday
                      ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 cursor-pointer'
                      : 'text-neutral-800 hover:bg-neutral-100 cursor-pointer'
                  )}
                  style={isSelected ? { backgroundColor: accentColor || '#000000', color: '#ffffff' } : undefined}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3 mt-3 border-t border-neutral-100">
            <button
              type="button"
              onClick={() => {
                if (!minDate || todayISO >= minDate) {
                  setTextValue(formatISOToMMDDYYYY(todayISO));
                  onChange(todayISO);
                  const [y, m] = todayISO.split('-').map(Number);
                  setViewYear(y);
                  setViewMonth(m - 1);
                  setIsOpen(false);
                }
              }}
              className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
            >
              {todayLabel} ({formatISOToMMDDYYYY(todayISO)})
            </button>
            <button
              type="button"
              onClick={() => {
                setTextValue('');
                onChange('');
                setIsOpen(false);
              }}
              className="text-xs font-bold text-neutral-400 hover:text-neutral-700 cursor-pointer"
            >
              {clearLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
