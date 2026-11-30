import { useEffect, useMemo, useRef, useState } from 'react';

type Props = {
    /** Выбранная дата «YYYY-MM-DD» или '' — все даты */
    value: string;
    onChange: (value: string) => void;
    /** Количество матчей по дням: «YYYY-MM-DD» → count */
    counts: Map<string, number>;
};

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function ScheduleDatePicker({ value, onChange, counts }: Props) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement | null>(null);

    // какой месяц показывать при открытии: выбранная дата → ближайший матч → текущий месяц
    const initialMonth = useMemo(() => {
        if (value) return monthOf(value);
        const todayKey = toYmd(new Date());
        const keys = Array.from(counts.keys()).sort();
        const upcoming = keys.find((k) => k >= todayKey) ?? keys[keys.length - 1];
        return upcoming ? monthOf(upcoming) : monthOf(todayKey);
    }, [value, counts]);

    const [month, setMonth] = useState(initialMonth);
    useEffect(() => {
        if (open) setMonth(initialMonth);
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

    // закрытие по клику снаружи и по Escape
    useEffect(() => {
        if (!open) return;
        const onDown = (e: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const todayKey = toYmd(new Date());
    const cells = useMemo(() => buildMonth(month.year, month.month), [month]);
    const monthTitle = new Date(month.year, month.month, 1)
        .toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const shiftMonth = (delta: number) => setMonth(({ year, month: m }) => {
        const d = new Date(year, m + delta, 1);
        return { year: d.getFullYear(), month: d.getMonth() };
    });

    const pick = (key: string) => {
        onChange(key === value ? '' : key);
        setOpen(false);
    };

    const totalInMonth = cells.reduce((sum, c) => sum + (c.inMonth ? counts.get(c.key) ?? 0 : 0), 0);

    return (
        <div className='sdp' ref={rootRef}>
            <button
                type='button'
                className={`sdp__trigger${value ? ' sdp__trigger--active' : ''}`}
                aria-haspopup='dialog'
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
            >
                <CalendarIcon/>
                <span className='sdp__trigger-text'>{value ? formatDateLabel(value) : 'All dates'}</span>
                <svg className={`sdp__chevron${open ? ' sdp__chevron--open' : ''}`} width='12' height='12'
                     viewBox='0 0 14 14' fill='none' aria-hidden='true'>
                    <path d='M3 5l4 4 4-4' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round'/>
                </svg>
            </button>

            {value && (
                <button type='button' className='sdp__clear' aria-label='Clear date' title='Clear date'
                        onClick={() => onChange('')}>
                    ×
                </button>
            )}

            {open && (
                <div className='sdp__popover' role='dialog' aria-label='Choose match date'>
                    <div className='sdp__header'>
                        <button type='button' className='sdp__nav' aria-label='Previous month' onClick={() => shiftMonth(-1)}>
                            <svg width='14' height='14' viewBox='0 0 14 14' fill='none' aria-hidden='true'>
                                <path d='M9 3L5 7l4 4' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round'/>
                            </svg>
                        </button>
                        <div className='sdp__title'>
                            <span>{monthTitle}</span>
                            <span className='sdp__subtitle'>
                                {totalInMonth ? `${totalInMonth} ${totalInMonth === 1 ? 'match' : 'matches'}` : 'No matches'}
                            </span>
                        </div>
                        <button type='button' className='sdp__nav' aria-label='Next month' onClick={() => shiftMonth(1)}>
                            <svg width='14' height='14' viewBox='0 0 14 14' fill='none' aria-hidden='true'>
                                <path d='M5 3l4 4-4 4' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round'/>
                            </svg>
                        </button>
                    </div>

                    <div className='sdp__grid' role='grid'>
                        {WEEKDAYS.map((w) => (
                            <div key={w} className='sdp__weekday' role='columnheader'>{w}</div>
                        ))}
                        {cells.map((c) => {
                            const count = counts.get(c.key) ?? 0;
                            const cls = [
                                'sdp__day',
                                !c.inMonth && 'sdp__day--outside',
                                count > 0 && 'sdp__day--has',
                                c.key === todayKey && 'sdp__day--today',
                                c.key === value && 'sdp__day--selected',
                            ].filter(Boolean).join(' ');
                            return (
                                <button
                                    key={c.key}
                                    type='button'
                                    role='gridcell'
                                    className={cls}
                                    disabled={count === 0}
                                    aria-selected={c.key === value}
                                    aria-label={`${formatDateLabel(c.key)}: ${count} ${count === 1 ? 'match' : 'matches'}`}
                                    title={count ? `${count} ${count === 1 ? 'match' : 'matches'}` : undefined}
                                    onClick={() => pick(c.key)}
                                >
                                    <span className='sdp__day-num'>{c.day}</span>
                                    {count > 0 && <span className='sdp__day-count'>{count}</span>}
                                </button>
                            );
                        })}
                    </div>

                    <div className='sdp__footer'>
                        <button
                            type='button'
                            className='sdp__link'
                            onClick={() => {
                                const t = monthOf(todayKey);
                                setMonth(t);
                                if (counts.get(todayKey)) pick(todayKey);
                            }}
                        >
                            Today
                        </button>
                        <button
                            type='button'
                            className='sdp__link'
                            disabled={!value}
                            onClick={() => { onChange(''); setOpen(false); }}
                        >
                            All dates
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ---------- утилиты ---------- */

type Month = { year: number; month: number };
type Cell = { key: string; day: number; inMonth: boolean };

/** 6 недель × 7 дней, неделя с воскресенья */
function buildMonth(year: number, month: number): Cell[] {
    const first = new Date(year, month, 1);
    const start = new Date(year, month, 1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        return { key: toYmd(d), day: d.getDate(), inMonth: d.getMonth() === month };
    });
}

function monthOf(ymd: string): Month {
    const [y, m] = ymd.split('-').map(Number);
    return { year: y, month: m - 1 };
}

export function toYmd(d: Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/* «2026-11-07» → «Today, Nov 7» / «Tomorrow, Nov 8» / «Mon, Nov 9, 2026» */
function formatDateLabel(ymd: string) {
    const [y, m, d] = ymd.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    if (Number.isNaN(date.getTime())) return ymd;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((date.getTime() - today.getTime()) / 86_400_000);
    const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    if (diffDays === 0) return `Today, ${monthDay}`;
    if (diffDays === 1) return `Tomorrow, ${monthDay}`;
    if (diffDays === -1) return `Yesterday, ${monthDay}`;
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function CalendarIcon() {
    return (
        <svg className='sdp__icon' width='14' height='14' viewBox='0 0 16 16' fill='none' aria-hidden='true'>
            <rect x='2' y='3' width='12' height='11' rx='2' stroke='currentColor' strokeWidth='1.4'/>
            <path d='M2 6.5h12M5.5 1.5v3M10.5 1.5v3' stroke='currentColor' strokeWidth='1.4' strokeLinecap='round'/>
        </svg>
    );
}
