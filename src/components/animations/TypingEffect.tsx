"use client"

import * as React from 'react';
import { motion, useInView } from 'framer-motion';

/** Reveals a heading one letter at a time. Screen readers get the whole word. */
export function TypingEffect({
    text,
    className,
    as: Tag = 'h2',
}: {
    text: string,
    className: string,
    as?: 'h1' | 'h2' | 'h3',
}) {
    const ref = React.useRef(null);
    const isInView = useInView(ref, { once: true });
    return (
        <Tag ref={ref} className={className} aria-label={text}>
            {text.split('').map((letter, index) => (
                <motion.span
                    aria-hidden="true"
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={isInView ? { opacity: 1 } : {}}
                    transition={{ duration: 0.2, delay: index * 0.1 }}
                >
                    {letter}
                </motion.span>
            ))}
        </Tag>
    );
}
