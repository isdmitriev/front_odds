import React, { useEffect, useState } from "react";
import { providerColor, providerIconUrl, providerInitials } from "./lowHoldFormat";

interface Props {
    name: string;
    link?: string | null;
    size?: number;
}

/** Иконка букмекера; если картинки нет или она не загрузилась — бейдж с инициалами. */
export default function LowHoldBookIcon({ name, link, size = 28 }: Props) {
    const url = providerIconUrl(name, link);
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [url]);

    const style = { width: size, height: size };

    return url && !failed ? (
        <img
            className="lh-book__logo lh-book__logo--img"
            style={style}
            src={url}
            alt=""
            title={name}
            onError={() => setFailed(true)}
        />
    ) : (
        <span
            className="lh-book__logo"
            style={{ ...style, background: providerColor(name), fontSize: Math.round(size * 0.36) }}
            title={name}
        >
            {providerInitials(name)}
        </span>
    );
}
