"use client";
import { cva, VariantProps } from "class-variance-authority";
import { motion } from "framer-motion";
import clsx from "clsx";
import { ButtonHTMLAttributes } from "react";

const buttonStyles = cva(
  "inline-flex items-center justify-center rounded-full px-5 py-2.5 font-semibold transition-colors disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-white text-black hover:bg-glow hover:text-black shadow-lg",
        ghost: "bg-white/10 text-white hover:bg-white/20",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
);

type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles>;

export function MotionButton({ variant, className, children, ...rest }: Props) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={clsx(buttonStyles({ variant }), className)}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
