"use client";

import gsap from "gsap";

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Clean editorial fade & subtle slide entrance for page views and cards
 */
export function animatePageIn(container) {
  if (!container || prefersReducedMotion()) return;
  gsap.fromTo(
    container,
    { opacity: 0, y: 10 },
    { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", clearProps: "all" }
  );
}

/**
 * Staggered entrance for list rows and card grids
 */
export function animateStaggerList(elements, stagger = 0.04) {
  if (!elements || elements.length === 0 || prefersReducedMotion()) return;
  gsap.fromTo(
    elements,
    { opacity: 0, y: 8 },
    {
      opacity: 1,
      y: 0,
      duration: 0.3,
      stagger,
      ease: "power2.out",
      clearProps: "all",
    }
  );
}

/**
 * Slide-in transition for slideover drawers (from right)
 */
export function animateDrawerOpen(drawerElement, backdropElement) {
  if (!drawerElement || prefersReducedMotion()) return;
  
  if (backdropElement) {
    gsap.fromTo(
      backdropElement,
      { opacity: 0 },
      { opacity: 1, duration: 0.25, ease: "power2.out" }
    );
  }

  gsap.fromTo(
    drawerElement,
    { x: "100%" },
    { x: "0%", duration: 0.35, ease: "power3.out" }
  );
}

/**
 * Slide-out transition for slideover drawers
 */
export function animateDrawerClose(drawerElement, backdropElement, onComplete) {
  if (!drawerElement || prefersReducedMotion()) {
    if (onComplete) onComplete();
    return;
  }

  if (backdropElement) {
    gsap.to(backdropElement, { opacity: 0, duration: 0.2, ease: "power2.in" });
  }

  gsap.to(drawerElement, {
    x: "100%",
    duration: 0.25,
    ease: "power3.in",
    onComplete,
  });
}

/**
 * Score counter animation (e.g., from 0 to matchScore %)
 */
export function animateScoreCounter(targetElement, finalScore, duration = 0.8) {
  if (!targetElement || prefersReducedMotion()) {
    if (targetElement) targetElement.textContent = `${finalScore}%`;
    return;
  }

  const obj = { val: 0 };
  gsap.to(obj, {
    val: finalScore,
    duration,
    ease: "power2.out",
    onUpdate: () => {
      targetElement.textContent = `${Math.round(obj.val)}%`;
    },
  });
}

