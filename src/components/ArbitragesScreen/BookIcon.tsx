import React, { useEffect, useState } from "react";
import { PROVIDER_ICONS, providerColor, providerInitials } from "./arbitrageFormat";

/** Своя иконка из PROVIDER_ICONS, иначе favicon сайта по ссылке, иначе null. */
export function bookIconUrl(name: string, link?: string | null): string | null {
    const custom = PROVIDER_ICONS[name];
    if (custom) return custom;
    if (!link) return null;
    try {
        const host = new URL(link).hostname;
        return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
    } catch {
        return null;
    }
}

interface Props {
    name: string;
    link?: string | null;
}

/** Иконка букмекера; если картинки нет или она не загрузилась — бейдж с инициалами. */
export default function BookIcon({ name, link }: Props) {
    const url = bookIconUrl(name, link);
    const [failed, setFailed] = useState(false);

    useEffect(() => setFailed(false), [url]);

    if (url && !failed) {
        return <img className="vb-book__logo vb-book__logo--img" src={url} alt="" onError={() => setFailed(true)} />;
    }
    return (
        <span className="vb-book__logo" style={{ background: providerColor(name) }}>
            {providerInitials(name)}
        </span>
    );
}
