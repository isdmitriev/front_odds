import React from 'react';

interface PlaceholderProps {
    title: string;
    description: string;
}

/** Заглушка для разделов, которые ещё не собраны. */
const Placeholder: React.FC<PlaceholderProps> = ({ title, description }) => (
    <section>
        <h1 className="app-page-title">{title}</h1>
        <p style={{ margin: 0, color: '#64748b' }}>{description}</p>
    </section>
);

export default Placeholder;
