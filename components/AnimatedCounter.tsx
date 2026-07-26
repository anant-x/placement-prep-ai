"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type AnimatedCounterProps = {
  value: number;
  className?: string;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
};

export function AnimatedCounter({
  value,
  className,
  duration = 0.3,
  decimals = 0,
  prefix = "",
  suffix = ""
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);
  const isInView = useInView(ref, { once: true, margin: "0px" });
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    setDisplayValue(value);
    hasAnimated.current = false;
  }, [value]);

  useEffect(() => {
    if (!isInView || hasAnimated.current) return;

    hasAnimated.current = true;

    if (prefersReducedMotion) {
      setDisplayValue(value);
      return;
    }

    const startValue =
      value > 100
        ? value - Math.min(25, value * 0.1)
        : value > 10
          ? value - 3
          : Math.max(0, value - 1);
    const controls = animate(startValue, value, {
      duration,
      ease: "easeOut",
      onUpdate: setDisplayValue
    });

    return () => controls.stop();
  }, [duration, isInView, prefersReducedMotion, value]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {displayValue.toLocaleString("en-IN", {
        maximumFractionDigits: decimals,
        minimumFractionDigits: decimals
      })}
      {suffix}
    </span>
  );
}
