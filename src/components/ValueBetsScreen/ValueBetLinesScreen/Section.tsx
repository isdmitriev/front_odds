import React, { useState } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "./Icons";

interface Props {
    title: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

/** Блок с заголовком по центру и сворачиванием по ^ */
export default function Section({ title, children, defaultOpen = true }: Props) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <section className="vbl-card vbl-section">
            <button type="button" className="vbl-section__head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
                <span className="vbl-section__title">{title}</span>
                <span className="vbl-section__chevron">{open ? <ChevronUpIcon size={16} /> : <ChevronDownIcon size={16} />}</span>
            </button>
            {open && <div className="vbl-section__body">{children}</div>}
        </section>
    );
}
