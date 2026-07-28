"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

type Direction = "up" | "down" | "left" | "right" | "none";

interface ScrollRevealProps {
  children: React.ReactNode;
  direction?: Direction;
  delay?: number;
  duration?: number;
  distance?: number;
  once?: boolean;
  className?: string;
  threshold?: number;
}

function getInitial(direction: Direction, distance: number) {
  switch (direction) {
    case "up": return { opacity: 0, y: distance };
    case "down": return { opacity: 0, y: -distance };
    case "left": return { opacity: 0, x: distance };
    case "right": return { opacity: 0, x: -distance };
    case "none": return { opacity: 0 };
  }
}

function getAnimate(direction: Direction) {
  switch (direction) {
    case "up":
    case "down": return { opacity: 1, y: 0 };
    case "left":
    case "right": return { opacity: 1, x: 0 };
    case "none": return { opacity: 1 };
  }
}

const enterTransition = {
  duration: 0.45,
  ease: [0.16, 1, 0.3, 1],
} as const;

export function ScrollReveal({
  children,
  direction = "up",
  delay = 0,
  duration = enterTransition.duration,
  distance = 24,
  once = true,
  className,
  threshold = 0.15,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const isInView = useInView(ref, { once, amount: threshold });

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const initial = getInitial(direction, distance);
  const animate = isInView ? getAnimate(direction) : initial;

  return (
    <motion.div
      ref={ref}
      initial={initial}
      animate={animate}
      transition={{
        duration,
        delay,
        ease: enterTransition.ease,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Stagger container — wrap children in ScrollRevealItem */
export function ScrollRevealGroup({
  children,
  className,
  staggerDelay = 0.05,
  threshold = 0.1,
}: {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  threshold?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const isInView = useInView(ref, { once: true, amount: threshold });

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: staggerDelay },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollRevealItem({
  children,
  className,
  direction = "up",
  distance = 20,
}: {
  children: React.ReactNode;
  className?: string;
  direction?: Direction;
  distance?: number;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, ...(direction === "up" ? { y: distance } : direction === "down" ? { y: -distance } : direction === "left" ? { x: distance } : direction === "right" ? { x: -distance } : {}) },
        visible: {
          opacity: 1,
          ...(direction === "up" || direction === "down" ? { y: 0 } : direction === "left" || direction === "right" ? { x: 0 } : {}),
          transition: enterTransition,
        },
      }}
    >
      {children}
    </motion.div>
  );
}
