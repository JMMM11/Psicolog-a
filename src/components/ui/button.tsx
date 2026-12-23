import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { Spinner } from "./spinner";

type Variant = "primary" | "secondary" | "ghost" | "aqua" | "danger" | "link";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "group/btn relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium " +
  "cursor-pointer transition-[background-color,color,box-shadow,transform,border-color,translate,scale] duration-250 ease-(--ease-out-soft) " +
  "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-navy text-white shadow-action hover:bg-navy-600 hover:shadow-action-hover motion-safe:hover:-translate-y-0.5 active:translate-y-0",
  secondary: "border border-navy-900/10 bg-white/70 text-ink shadow-sm hover:border-navy-200 hover:bg-white hover:shadow-md motion-safe:hover:-translate-y-0.5 active:translate-y-0",
  ghost: "text-ink hover:bg-sand",
  aqua: "bg-aqua-100 text-aqua-700 hover:bg-aqua-200",
  danger: "bg-danger text-white hover:bg-[#962f26]",
  link: "rounded-md px-0 text-navy underline decoration-navy-200 underline-offset-4 hover:decoration-navy",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[0.95rem]",
  lg: "h-13 px-7 text-base",
  icon: "size-10",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children?: ReactNode;
  className?: string;
}

export function buttonClasses({ variant = "primary", size = "md", className }: Omit<CommonProps, "children" | "loading">) {
  return cn(base, variants[variant], variant !== "link" && sizes[size], className);
}

type ButtonProps = CommonProps & ComponentProps<"button">;

export function Button({ variant, size, loading, className, children, disabled, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  );
}

type ButtonLinkProps = CommonProps & ComponentProps<typeof Link>;

export function ButtonLink({ variant, size, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses({ variant, size, className })} {...props}>
      {children}
    </Link>
  );
}
