import { cn } from "cn";
import type { SVGProps } from "react";

import {
  MAIN_WORDMARK_NODES,
  SUBHEADING_NODES,
} from "@/components/logo/wordmark-paths";
import { STUDIO } from "@/data/studio";

// Centers "TATTOO COLLECTIVE" (cx=948.33) under "BLOODROOT" (cx=1029.49).
const SUBHEADING_CENTER_OFFSET_X = 81.16;

export const BloodrootWordmark = ({
  className,
  ...props
}: SVGProps<SVGSVGElement>) => (
  <svg
    aria-label={STUDIO.name}
    className={cn("select-none", className)}
    role="img"
    viewBox="388 878 1283 302"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g fill="currentColor">
      {MAIN_WORDMARK_NODES.map((node, idx) => (
        <path d={node.attrs.d} key={node.attrs.id ?? `m-${idx}`} />
      ))}
      <g transform={`translate(${SUBHEADING_CENTER_OFFSET_X} 0)`}>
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
    </g>
  </svg>
);
