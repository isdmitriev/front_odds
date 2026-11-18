import React, { useEffect, useState } from "react";
import { PROVIDER_ICONS, providerColor, providerInitials } from "../valueBetsFormat";

/** Своя иконка из PROVIDER_ICONS, иначе favicon сайта по ссылке, иначе null. */
export function providerLogoUrl(name: string, link?: string | null): string | null {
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
    size?: number;
}

/** Иконка букмекера; если картинки нет или она не загрузилась — бейдж с инициалами. */
export default function ProviderLogo({ name, link, size = 22 }: Props) {
    const url = providerLogoUrl(name, link);
    const [failed, setFailed] = useState(false);

    useEffect(() => setFailed(false), [url]);

    const style = { width: size, height: size };

    if (url && !failed) {
        return (
            <img
                className="vb-book__logo vb-book__logo--img"
                style={style}
                src={url}
                alt=""
                title={name}
                onError={() => setFailed(true)}
            />
        );
    }
    return (
        <span
            className="vb-book__logo"
            style={{ ...style, background: providerColor(name), fontSize: Math.round(size * 0.4) }}
            title={name}
        >
            {providerInitials(name)}
        </span>
    );
}
