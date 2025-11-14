/**
 * Motion Tokens & Reduced Motion Provider
 * Centralized animation configuration with accessibility support
 */

import { createContext, useContext, ReactNode, useEffect, useState } from 'react';

// Motion duration tokens (ms)
export const motionDuration = {
  instant: 0,
  fast: 150,
  base: 250,
  slow: 350,
  slower: 500,
} as const;

// Easing functions
export const motionEasing = {
  linear: [0, 0, 1, 1],
  easeIn: [0.4, 0, 1, 1],
  easeOut: [0, 0, 0.2, 1],
  easeInOut: [0.4, 0, 0.2, 1],
  spring: [0.68, -0.55, 0.265, 1.55],
  bounce: [0.68, -0.6, 0.32, 1.6],
} as const;

// Animation presets
export const animationPresets = {
  none: {
    initial: {},
    animate: {},
    exit: {},
    transition: { duration: 0 },
  },
  subtle: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: motionDuration.fast / 1000, ease: motionEasing.easeOut },
  },
  smooth: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { duration: motionDuration.base / 1000, ease: motionEasing.easeOut },
  },
  snappy: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: { duration: motionDuration.fast / 1000, ease: motionEasing.spring },
  },
} as const;

// Slide animations
export const slideVariants = {
  left: {
    initial: { x: -20, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: -20, opacity: 0 },
  },
  right: {
    initial: { x: 20, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: 20, opacity: 0 },
  },
  up: {
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: 20, opacity: 0 },
  },
  down: {
    initial: { y: -20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: -20, opacity: 0 },
  },
} as const;

// Stagger children animation
export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
} as const;

export const staggerItem = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
} as const;

// ReducedMotion Context
interface MotionContextValue {
  prefersReducedMotion: boolean;
  animationPreset: keyof typeof animationPresets;
}

const MotionContext = createContext<MotionContextValue>({
  prefersReducedMotion: false,
  animationPreset: 'smooth',
});

export const useMotion = () => useContext(MotionContext);

interface MotionProviderProps {
  children: ReactNode;
  defaultPreset?: keyof typeof animationPresets;
}

export function MotionProvider({ children, defaultPreset = 'smooth' }: MotionProviderProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const animationPreset = prefersReducedMotion ? 'none' : defaultPreset;

  return (
    <MotionContext.Provider value={{ prefersReducedMotion, animationPreset }}>
      {children}
    </MotionContext.Provider>
  );
}

// Utility to get motion-safe animation config
export function getMotionConfig(preset: keyof typeof animationPresets = 'smooth') {
  return animationPresets[preset];
}

// Utility to conditionally apply motion
export function useConditionalMotion<T>(motionProps: T, fallback: T): T {
  const { prefersReducedMotion } = useMotion();
  return prefersReducedMotion ? fallback : motionProps;
}
