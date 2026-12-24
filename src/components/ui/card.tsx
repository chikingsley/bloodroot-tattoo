import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";

const cardVariants = cva(
  "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground [--card-spacing:--spacing(5)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        accent: "ring-1 ring-primary/45",
        default: "ring-1 ring-border",
        framed:
          "pt-0 ring-2 ring-primary/75 transition-[box-shadow,border-color] duration-200 [--card-spacing:--spacing(4)] hover:ring-primary xl:[--card-spacing:--spacing(5)]",
      },
    },
  }
);

const Card = ({
  className,
  size = "default",
  variant = "default",
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & { size?: "default" | "sm" }) => (
  <div
    className={cn(cardVariants({ className, variant }))}
    data-size={size}
    data-slot="card"
    {...props}
  />
);

const CardHeader = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div
    className={cn(
      "group/card-header @container/card-header grid auto-rows-min items-start gap-1.5 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
      className
    )}
    data-slot="card-header"
    {...props}
  />
);

const cardTitleVariants = cva(
  "font-heading leading-snug font-medium tracking-tight group-data-[size=sm]/card:text-base",
  {
    defaultVariants: {
      size: "default",
    },
    variants: {
      size: {
        default: "text-xl",
        lg: "text-2xl",
      },
    },
  }
);

const CardTitle = ({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardTitleVariants>) => (
  <div
    className={cn(cardTitleVariants({ className, size }))}
    data-slot="card-title"
    {...props}
  />
);

const CardDescription = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    className={cn("text-sm text-muted-foreground", className)}
    data-slot="card-description"
    {...props}
  />
);

const CardAction = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div
    className={cn(
      "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
      className
    )}
    data-slot="card-action"
    {...props}
  />
);

const CardContent = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div
    className={cn("px-(--card-spacing)", className)}
    data-slot="card-content"
    {...props}
  />
);

const CardFooter = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div
    className={cn(
      "mt-auto flex items-center rounded-b-xl border-t border-border/60 bg-muted/35 p-(--card-spacing)",
      className
    )}
    data-slot="card-footer"
    {...props}
  />
);

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardVariants,
};
