import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "coral" | "soft";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-soft " +
  "active:translate-y-px disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-white hover:bg-ink-soft hover:-translate-y-0.5 hover:shadow-lift",
  secondary: "bg-canvas text-ink border border-line-strong hover:border-ink hover:-translate-y-0.5",
  ghost: "text-ink hover:bg-cream-deep",
  coral: "bg-coral text-white hover:bg-coral-hover hover:-translate-y-0.5 hover:shadow-lift",
  soft: "bg-cream-deep text-ink hover:bg-line"
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px]"
};

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", block, className, type = "button", ...props },
  ref
) {
  return <button ref={ref} type={type} className={buttonClasses(variant, size, cn(block && "w-full", className))} {...props} />;
});

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
}

export function ButtonLink({ variant = "primary", size = "md", block, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, cn(block && "w-full", className))} {...props} />;
}
