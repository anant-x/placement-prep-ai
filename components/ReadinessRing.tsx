"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { ReadinessSignal } from "@/components/ReadinessSignal";

type ReadinessRingProps = {
  score: number;
  average?: number;
  label?: string;
  className?: string;
};

export function ReadinessRing({
  score,
  average,
  label = "Placement readiness",
  className = ""
}: ReadinessRingProps) {
  const prefersReducedMotion = useReducedMotion();
  const radius = 72;
  const center = 88;

  return (
    <LazyMotion features={domAnimation}>
      <div className={`relative mx-auto aspect-square w-full max-w-[240px] ${className}`}>
        <svg viewBox="0 0 176 176" className="h-full w-full -rotate-90">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="13"
            className="text-white/12"
          />
          {typeof average === "number" ? (
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              pathLength="100"
              strokeDasharray={`${average} ${100 - average}`}
              strokeLinecap="round"
              className="text-amber-300/80"
            />
          ) : null}
          <m.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="13"
            pathLength="100"
            strokeDasharray={`${score} ${100 - score}`}
            strokeLinecap="round"
            className="text-emerald-400"
            initial={false}
            whileInView={prefersReducedMotion ? undefined : { opacity: [0.78, 1] }}
            viewport={{ once: true, amount: 0.55 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          />
        </svg>

        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
              <ReadinessSignal barClassName="bg-emerald-300" />
            </div>
            <p className="text-xs font-black uppercase tracking-normal text-white/58">
              {label}
            </p>
            <p className="mt-1 text-5xl font-black text-white">
              <AnimatedCounter value={score} />
            </p>
            <p className="text-sm font-bold text-white/58">out of 100</p>
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}
