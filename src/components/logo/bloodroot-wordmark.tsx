import { cn } from "cn";
import type { SVGProps } from "react";

import {
  MAIN_WORDMARK_NODES,
  SUBHEADING_NODES,
} from "@/components/logo/wordmark-paths";
import { STUDIO } from "@/data/studio";

export const BloodrootWordmark = ({
  className,
  ...props
}: SVGProps<SVGSVGElement>) => (
  <svg
    aria-label={STUDIO.name}
    className={cn("select-none", className)}
    role="img"
    viewBox="390 880 1280 300"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g fill="currentColor">
      {MAIN_WORDMARK_NODES.map((node, idx) => (
        <path d={node.attrs.d} key={node.attrs.id ?? `m-${idx}`} />
      ))}
      {SUBHEADING_NODES.map((node, idx) => {
        const key = node.attrs.id ?? `s-${idx}`;

        if (node.tag === "rect") {
          return (
            <rect
              height={node.attrs.height}
              key={key}
              width={node.attrs.width}
              x={node.attrs.x}
              y={node.attrs.y}
            />
          );
        }

        if (node.tag === "polygon") {
          return <polygon key={key} points={node.attrs.points} />;
        }

        return <path d={node.attrs.d} key={key} />;
      })}
    </g>
  </svg>
);
