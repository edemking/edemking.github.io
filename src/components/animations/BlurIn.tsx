'use client';
import { motion, useInView } from 'framer-motion';
import * as React from 'react';
import { useMotionOK } from '@/components/providers/MotionProvider';

/** Fades content in from a blur. Skipped entirely for reduced-motion visitors. */
export const BlurIn = ({ children, className, delay }: { children: React.ReactNode, className?: string, delay?: number }) => {
    const ref = React.useRef(null);
    const isInView = useInView(ref, { once: true });
    const motionOK = useMotionOK();

    if (!motionOK) return <span className={className}>{children}</span>;

    return (
        <motion.span
            ref={ref}
            initial={{ filter: 'blur(8px)', opacity: 0 }}
            animate={isInView ? { filter: 'blur(0px)', opacity: 1 } : {}}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: delay }}
            className={className}
        >
            {children}
        </motion.span>
    );
};
