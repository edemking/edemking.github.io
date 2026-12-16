'use client';

import { motion } from "framer-motion";
import * as React from 'react';
import { useMotionOK } from '@/components/providers/MotionProvider';

/**
 * Endless horizontal scroll of its children, from `initialValue` to
 * `directionValue` (px) over `durationVal` seconds. Holds still for
 * reduced-motion visitors.
 */
const Marquee = ({
    children,
    initialValue = 0,
    directionValue = 2000,
    durationVal = 20,
}: {
    children: React.JSX.Element,
    initialValue?: number,
    directionValue?: number,
    durationVal?: number,
}) => {
    const motionOK = useMotionOK();

    return (
        <motion.div
            className="absolute whitespace-nowrap"
            initial={{ x: initialValue }}
            animate={motionOK ? { x: [initialValue, directionValue] } : { x: initialValue }}
            transition={motionOK ? {
                duration: durationVal,
                ease: "linear",
                repeat: Infinity,
                repeatType: "loop",
                delay: .5,
            } : { duration: 0 }}
        >
            {children}
        </motion.div>
    );
};

export default Marquee;
