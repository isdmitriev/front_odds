import React from "react";

/* Simple 24x24 icons drawn to match the telemetry tab bar. They use currentColor, so the
   active / inactive colour comes from CSS. */

type IconProps = { className?: string };

const base = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
    focusable: false,
} as const;

export const FeedIcon: React.FC<IconProps> = ({ className }) => (
    <svg {...base} className={className}>
        <path d="M12 3 3 10.2V21h6.5v-6h5v6H21V10.2L12 3Z" />
    </svg>
);

export const SheetIcon: React.FC<IconProps> = ({ className }) => (
    <svg {...base} className={className}>
        <path d="M21.2 6.3a5.5 5.5 0 0 1-7.1 6.6l-7.3 7.3a2.1 2.1 0 0 1-3-3l7.3-7.3a5.5 5.5 0 0 1 6.6-7.1l-3.3 3.3.6 2.9 2.9.6 3.3-3.3Z" />
    </svg>
);

export const SimulatorIcon: React.FC<IconProps> = ({ className }) => (
    <svg {...base} className={className}>
        <rect x="4" y="12" width="3.6" height="8" />
        <rect x="10.2" y="4" width="3.6" height="16" />
        <rect x="16.4" y="9" width="3.6" height="11" />
    </svg>
);

export const RecordIcon: React.FC<IconProps> = ({ className }) => (
    <svg {...base} className={className}>
        {[4, 10, 16].flatMap((y) =>
            [4, 10, 16].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="4.4" height="4.4" />)
        )}
    </svg>
);
