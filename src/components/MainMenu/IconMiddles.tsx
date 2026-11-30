import React from 'react';

interface Props {
    size?: number | string;
    stroke?: number | string;
    className?: string;
}

/** Иконка Middles: две стрелки сходятся к центральной линии (в стиле Tabler, цвет — currentColor) */
const IconMiddles: React.FC<Props> = ({ size = 24, stroke = 2, className }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        {/* центральная линия — «середина» */}
        <path d="M12 4v16"/>
        {/* стрелка слева → к центру */}
        <path d="M3 12h6"/>
        <path d="M6.5 9l2.5 3l-2.5 3"/>
        {/* стрелка справа → к центру */}
        <path d="M21 12h-6"/>
        <path d="M17.5 9l-2.5 3l2.5 3"/>
    </svg>
);

export default IconMiddles;
