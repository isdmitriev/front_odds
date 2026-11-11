import { useEffect, useMemo, useRef, useState } from "react";
import "./GroupedSelect.css";

export interface SelectItem {
    label: string;
    value: string;
}

export interface SelectGroup {
    /** Заголовок секции. Без заголовка — простой список. */
    title?: string;
    items: SelectItem[];
}

interface GroupedSelectProps {
    groups: SelectGroup[];
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    placeholder: string;
    /** Сколько колонок пунктов внутри секции. */
    columns?: 1 | 2;
    /** Ширина панели в px. По умолчанию — ширина кнопки. */
    panelWidth?: number;
    /** К какому краю кнопки прижимать панель (right — чтобы не вылезти за контейнер). */
    align?: "left" | "right";
    invalid?: boolean;
    emptyText?: string;
}

export default function GroupedSelect({
    groups,
    value,
    onChange,
    onBlur,
    placeholder,
    columns = 1,
    panelWidth,
    align = "left",
    invalid = false,
    emptyText = "Нет данных",
}: GroupedSelectProps) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    const selected = useMemo(
        () => groups.flatMap(g => g.items).find(i => i.value === value),
        [groups, value]
    );
    const hasItems = groups.some(g => g.items.length > 0);

    const close = () => {
        setOpen(false);
        onBlur?.();
    };

    // Закрытие по клику вне компонента и по Esc
    useEffect(() => {
        if (!open) return;
        const onMouseDown = (e: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) close();
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
        };
        document.addEventListener("mousedown", onMouseDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onMouseDown);
            document.removeEventListener("keydown", onKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    return (
        <div className="gs" ref={rootRef}>
            <button
                type="button"
                className={`gs-trigger${open ? " is-open" : ""}${invalid ? " is-invalid" : ""}`}
                onClick={() => (open ? close() : setOpen(true))}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className={selected ? "gs-value" : "gs-placeholder"}>
                    {selected ? selected.label : placeholder}
                </span>
                <svg className="gs-chevron" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.5"
                          strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            {open && (
                <div
                    className={`gs-panel gs-align-${align}`}
                    style={panelWidth ? { width: panelWidth } : undefined}
                    role="listbox"
                >
                    {!hasItems && <div className="gs-empty">{emptyText}</div>}

                    {groups.map((group, gi) =>
                        group.items.length === 0 ? null : (
                            <section key={group.title ?? gi} className="gs-group">
                                {group.title && <h3 className="gs-group-title">{group.title}</h3>}
                                <ul
                                    className="gs-items"
                                    style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
                                >
                                    {group.items.map(item => {
                                        const active = item.value === value;
                                        return (
                                            <li key={item.value}>
                                                <button
                                                    type="button"
                                                    role="option"
                                                    aria-selected={active}
                                                    className={`gs-item${active ? " is-active" : ""}`}
                                                    onClick={() => {
                                                        onChange(item.value);
                                                        close();
                                                    }}
                                                >
                                                    <span>{item.label}</span>
                                                    {active && (
                                                        <svg className="gs-check" width="16" height="16"
                                                             viewBox="0 0 24 24" aria-hidden="true">
                                                            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none"
                                                                  stroke="currentColor" strokeWidth="2.2"
                                                                  strokeLinecap="round" strokeLinejoin="round" />
                                                        </svg>
                                                    )}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        )
                    )}
                </div>
            )}
        </div>
    );
}
