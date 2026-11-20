import React from 'react';

interface Props {
    size?: number | string;
    stroke?: number | string;
    className?: string;
}

/** Иконка Low Hold: два $ над перекладиной на опоре (в стиле Tabler, цвет — currentColor) */
const IconLowhold: React.FC<Props> = ({ size = 24, stroke = 2, className }) => (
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
        {/* левый $ */}
        <path d="M8.5 6a1.5 1.5 0 0 0 -1.5 -1h-.5a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-.5a1.5 1.5 0 0 1 -1.5 -1"/>
        <path d="M7 3.5v1.5M7 11v1.5"/>
        {/* правый $ */}
        <path d="M18.5 6a1.5 1.5 0 0 0 -1.5 -1h-.5a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-.5a1.5 1.5 0 0 1 -1.5 -1"/>
        <path d="M17 3.5v1.5M17 11v1.5"/>
        {/* перекладина и опора */}
        <path d="M3 15h18"/>
        <path d="M12 15l-2.5 5h5z"/>
    </svg>
);

export default IconLowhold;
