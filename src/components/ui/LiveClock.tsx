"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export interface LiveClockProps {
  className?: string;
  showLabel?: boolean;
}

const PLACEHOLDER_TIME = "--:--:--";

const istTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export function LiveClock({ className, showLabel = true }: LiveClockProps) {
  const [time, setTime] = useState<string>(PLACEHOLDER_TIME);

  useEffect(() => {
    const update = () => {
      setTime(istTimeFormatter.format(new Date()));
    };

    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <span
      className={cn(
        "type-mono-telemetry inline-flex items-center gap-1.5 text-[var(--text-muted)]",
        className,
      )}
    >
      <time
        suppressHydrationWarning
        dateTime={time === PLACEHOLDER_TIME ? undefined : time}
        className="text-[var(--text-secondary)]"
      >
        {time}
      </time>
      {showLabel ? <span aria-label="India Standard Time">IST</span> : null}
    </span>
  );
}
