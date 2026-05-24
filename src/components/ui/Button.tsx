import { cn } from "@/lib/cn";
import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

interface BaseProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
}

interface ButtonProps extends BaseProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> {
  href?: undefined;
}

interface AnchorProps extends BaseProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> {
  href: string;
}

type Props = ButtonProps | AnchorProps;

const VARIANT_STYLES: Record<Variant, string> = {
  primary:
    "bg-accent text-bg hover:bg-accent-hover hover:shadow-[0_0_32px_rgba(232,200,133,0.25)] hover:-translate-y-0.5 active:translate-y-0",
  secondary:
    "border border-border-hover text-text bg-transparent hover:bg-surface-hover hover:border-border-strong",
  ghost:
    "text-text-secondary hover:text-text bg-transparent hover:bg-surface-hover",
};

const SIZE_STYLES: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-2.5 text-sm md:text-base",
  lg: "px-8 py-3.5 text-base",
};

const BASE =
  "inline-flex items-center justify-center gap-2 font-medium rounded-md transition-all duration-240 ease-out " +
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg " +
  "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none";

/**
 * Button 组件：自动根据 href 渲染为 <a> 或 <button>。
 * 内部 / 外部 href 都用普通 <a>；下游需要客户端导航请直接用 next/link Link。
 */
export function Button(props: Props) {
  const {
    variant = "primary",
    size = "md",
    className,
    children,
    ...rest
  } = props;

  const merged = cn(BASE, VARIANT_STYLES[variant], SIZE_STYLES[size], className);

  if ("href" in props && props.href) {
    const { href, ...anchorRest } = rest as AnchorProps;
    return (
      <a href={href} className={merged} {...anchorRest}>
        {children}
      </a>
    );
  }

  return (
    <button className={merged} {...(rest as ButtonProps)}>
      {children}
    </button>
  );
}
