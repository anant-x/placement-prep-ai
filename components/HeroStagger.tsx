"use client";

import { Children, type ReactNode } from "react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import type { Variants } from "framer-motion";

type HeroStaggerProps = {
  children: ReactNode;
  className?: string;
};

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04
    }
  }
};

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: "easeOut" }
  }
};

export function HeroStagger({ children, className }: HeroStaggerProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        className={className}
        variants={prefersReducedMotion ? undefined : container}
        initial={prefersReducedMotion ? false : "hidden"}
        animate={prefersReducedMotion ? undefined : "show"}
      >
        {Children.toArray(children).map((child, index) => (
          <m.div key={index} variants={prefersReducedMotion ? undefined : item}>
            {child}
          </m.div>
        ))}
      </m.div>
    </LazyMotion>
  );
}
