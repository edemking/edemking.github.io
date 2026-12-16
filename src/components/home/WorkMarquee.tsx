"use client";

import { useId } from "react";
import Marquee from "@/components/animations/Marquee";
import { figtreeBoldClass, figtreeBoldItalic } from "@/lib/fonts";

/** The 16-point brand star. Each instance gets its own gradient id. */
function GradientStar() {
  const id = useId();
  return (
    <svg aria-hidden="true" width="141" height="176" viewBox="0 0 141 176" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M125.76 125.832L114.111 124.199L112.043 135.779L101.468 130.626L95.9224 141L87.4577 132.832L78.9777 140.984L73.4515 130.6L62.8673 135.733L60.8204 124.149L49.1681 125.76L50.801 114.111L39.2211 112.043L44.3739 101.468L34 95.9224L42.1683 87.4577L34.0158 78.9779L44.4001 73.4515L39.267 62.8674L50.8507 60.8204L49.2396 49.1683L60.8889 50.801L62.9575 39.2211L73.532 44.3739L79.0776 34L87.5423 42.1683L96.0223 34.0158L101.548 44.4001L112.133 39.2671L114.18 50.8508L125.832 49.2396L124.199 60.8889L135.779 62.9575L130.626 73.532L141 79.0776L132.832 87.5424L140.984 96.0223L130.6 101.548L135.733 112.133L124.149 114.18L125.76 125.832Z"
        fill={`url(#${id})`}
      />
      <defs>
        <linearGradient id={id} x1="34" y1="87.5" x2="141" y2="87.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3DFD" />
          <stop offset="1" stopColor="#9A06CB" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** The "Select work" banner. Decorative: the section has a real heading. */
export default function WorkMarquee() {
  const word = (ghost: boolean, key: number) => (
    <span key={key} className={`flex items-center gap-10 pr-10 ${ghost ? "text-ghost" : ""}`}>
      <span>Select</span>
      <span className={figtreeBoldItalic.className}>Work</span>
      <GradientStar />
    </span>
  );
  return (
    <Marquee duration={40} label="banner" className="h-[10em] lg:h-[20em] flex items-center">
      <p className={`${figtreeBoldClass} uppercase text-[12vw] leading-none flex items-center whitespace-nowrap`}>
        {[false, true, false, true].map((ghost, i) => word(ghost, i))}
      </p>
    </Marquee>
  );
}
