import { useRef } from "react"
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react"

const getVariantFilter = (variantValue) =>
  typeof variantValue === "function" ? undefined : variantValue.filter

export function BlurFade({
  children,
  className,
  variant,
  duration = 0.4,
  delay = 0,
  offset = 6,
  direction = "down",
  inView = false,
  inViewMargin = "-50px",
  blur = "6px",
  ...props
}) {
  const elementReference = useRef(null)
  const shouldReduceMotion = useReducedMotion()
  const inViewResult = useInView(elementReference, {
    once: true,
    margin: inViewMargin,
  })
  const isInView = !inView || inViewResult
  const defaultVariants = {
    hidden: {
      [direction === "left" || direction === "right" ? "x" : "y"]:
        direction === "right" || direction === "down" ? -offset : offset,
      opacity: 0,
      filter: `blur(${blur})`,
    },
    visible: {
      [direction === "left" || direction === "right" ? "x" : "y"]: 0,
      opacity: 1,
      filter: "blur(0px)",
    },
  }
  const combinedVariants = variant ?? defaultVariants
  const reducedMotionVariants = {
    hidden: { opacity: 1 },
    visible: { opacity: 1 },
  }
  const animationVariants = shouldReduceMotion
    ? reducedMotionVariants
    : combinedVariants

  const hiddenFilter = getVariantFilter(combinedVariants.hidden)
  const visibleFilter = getVariantFilter(combinedVariants.visible)

  const shouldTransitionFilter =
    !shouldReduceMotion &&
    hiddenFilter != null &&
    visibleFilter != null &&
    hiddenFilter !== visibleFilter

  return (
    <AnimatePresence>
      <motion.div
        ref={elementReference}
        initial={shouldReduceMotion ? false : "hidden"}
        animate={isInView ? "visible" : "hidden"}
        exit={shouldReduceMotion ? false : "hidden"}
        variants={animationVariants}
        transition={{
          delay: shouldReduceMotion ? 0 : 0.04 + delay,
          duration: shouldReduceMotion ? 0 : duration,
          ease: "easeOut",
          ...(shouldTransitionFilter ? { filter: { duration } } : {}),
        }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
