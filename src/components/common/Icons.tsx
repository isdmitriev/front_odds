import React from "react";

type IconProps = React.SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 18, children, ...rest }: IconProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            {...rest}
        >
            {children}
        </svg>
    );
}

export const SearchIcon = (p: IconProps) => (
    <Svg {...p}>
        <circle cx="11" cy="11" r="7.5" />
        <path d="m21 21-4.6-4.6" />
    </Svg>
);

export const PlayIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" fill="currentColor" stroke="none" />
    </Svg>
);

export const PauseIcon = (p: IconProps) => (
    <Svg {...p}>
        <rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" />
        <rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" />
    </Svg>
);

export const SlidersIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M20 7h-9" />
        <path d="M14 17H4" />
        <circle cx="17" cy="17" r="3" />
        <circle cx="7" cy="7" r="3" />
    </Svg>
);

export const ChevronDownIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="m6 9 6 6 6-6" />
    </Svg>
);

export const BellIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </Svg>
);

export const RefreshIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
        <path d="M8 16H3v5" />
    </Svg>
);

export const MoreIcon = (p: IconProps) => (
    <Svg {...p}>
        <circle cx="12" cy="5" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="12" cy="19" r="1" />
    </Svg>
);

export const PanelIcon = (p: IconProps) => (
    <Svg {...p}>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <rect x="13" y="7" width="4" height="10" rx="1" fill="currentColor" stroke="none" />
    </Svg>
);

export const PlusCircleIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.6}>
        <circle cx="12" cy="12" r="9.5" />
        <path d="M8.5 12h7" />
        <path d="M12 8.5v7" />
    </Svg>
);

export const LeagueIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <circle cx="12" cy="12" r="9.5" />
        <path d="M12 2.5a14.5 14.5 0 0 0 0 19 14.5 14.5 0 0 0 0-19" />
        <path d="M2.5 12h19" />
    </Svg>
);

export const PinIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <path d="M12 17v5" />
        <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </Svg>
);

export const GraduationCapIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
        <path d="M22 10v6" />
        <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
    </Svg>
);

export const ArrowUpRightIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={2.4}>
        <path d="M7 7h10v10" />
        <path d="M7 17 17 7" />
    </Svg>
);

export const GridIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18" />
        <path d="M3 15h18" />
        <path d="M9 3v18" />
        <path d="M15 3v18" />
    </Svg>
);

export const CalendarIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <path d="M8 2v4" />
        <path d="M16 2v4" />
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M3 10h18" />
    </Svg>
);

export const ChartBoardIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <path d="M2 3h20" />
        <path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3" />
        <path d="m7 21 5-5 5 5" />
        <path d="m7 11 3-3 3 3 4-4" />
    </Svg>
);

export const ReceiptIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
        <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
        <path d="M12 17.5v-11" />
    </Svg>
);

export const CalculatorIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <path d="M8 6h8" />
        <path d="M16 14v4" />
        <path d="M16 10h.01" />
        <path d="M12 10h.01" />
        <path d="M8 10h.01" />
        <path d="M12 14h.01" />
        <path d="M8 14h.01" />
        <path d="M12 18h.01" />
        <path d="M8 18h.01" />
    </Svg>
);

export const FlagIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
        <path d="M4 22v-7" />
    </Svg>
);

export const EyeOffIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
        <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
        <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
        <path d="m2 2 20 20" />
    </Svg>
);

export const ArrowDownUpIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <path d="m21 8-4-4-4 4" />
        <path d="M17 4v16" />
    </Svg>
);

export const ChevronUpIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="m18 15-6-6-6 6" />
    </Svg>
);

export const ChevronLeftIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="m15 18-6-6 6-6" />
    </Svg>
);

export const CubeIcon = (p: IconProps) => (
    <Svg {...p} strokeWidth={1.8}>
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
    </Svg>
);
