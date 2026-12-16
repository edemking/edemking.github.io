'use client'

import React, { useEffect, useState } from 'react';

const format = (timeZone: string) =>
  new Date().toLocaleTimeString("en-US", { timeZone, hour: '2-digit', minute: '2-digit' });

/** Current local time in Accra. Shows hours and minutes, so it ticks once a minute. */
const LiveTime = ({ timeZone = "Africa/Accra", label = "GMT | GHANA" }: { timeZone?: string, label?: string }) => {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const update = () => setTime(format(timeZone));
    update();
    // Align to the next minute boundary, then tick every minute.
    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(() => {
      update();
      interval = setInterval(update, 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [timeZone]);

  return <div className="live-time" suppressHydrationWarning>{time} {label}</div>;
};

export default LiveTime;
