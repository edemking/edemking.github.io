'use client'

import React from 'react'
import { TypingEffect } from '../animations/TypingEffect'
import { motion, useInView } from 'framer-motion'

const SectionTitle = ({
    content,
    className,
    showPoint = true,
    as = 'h2',
}: {
    content: string,
    className?: string,
    showPoint?: boolean,
    as?: 'h1' | 'h2' | 'h3',
}) => {

    const ref = React.useRef(null);
    const isInView = useInView(ref, { once: true });

    return (
        <>
            <span className={`${className} relative`}>
                {showPoint &&
                    <motion.span
                        ref={ref}
                        initial={{ y: -100, opacity: 0 }}
                        animate={isInView ? { y: 0, opacity: 1 } : {}}
                        transition={{
                            duration: 0.7, delay: 0.7, type: 'spring', bounce: 0.7,
                        }}
                        exit={{ y: 50, opacity: 0 }}
                        aria-hidden="true"
                        className="title-gradient-circle"></motion.span>
                }
                <TypingEffect text={content} className={`${className}`} as={as} />
            </span>
        </>
    )
}

export default SectionTitle