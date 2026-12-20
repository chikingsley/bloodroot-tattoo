import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger);

/**
 * Scroll-scrubbed botanical root canopy bridging the hero into the 3 artist cards.
 * Branches outward from the center stem to crown Kelechi, Alex, and Jameson's cards.
 */
export const RootBridge = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const mm = gsap.matchMedia();

    if (container) {
      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const primaryRoots = gsap.utils.toArray<SVGPathElement>(
            "[data-bridge-primary='true']",
            container
          );

          const secondaryRoots = gsap.utils.toArray<SVGPathElement>(
            "[data-bridge-secondary='true']",
            container
          );

          const buds = gsap.utils.toArray<SVGCircleElement>(
            "[data-bridge-bud='true']",
            container
          );

          gsap.set([...primaryRoots, ...secondaryRoots], { drawSVG: "0% 0%" });
          gsap.set(buds, {
            opacity: 0,
            scale: 0.6,
            transformOrigin: "50% 50%",
          });

          const tl = gsap.timeline({
            scrollTrigger: {
              end: "bottom 62%",
              scrub: 0.7,
              start: "top 86%",
              trigger: container,
            },
          });

          tl.to(
            primaryRoots,
            { drawSVG: "0% 100%", duration: 0.85, ease: "none", stagger: 0.06 },
            0
          )
            .to(
              secondaryRoots,
              {
                drawSVG: "0% 100%",
                duration: 0.65,
                ease: "none",
                stagger: 0.05,
              },
              0.35
            )
            .to(
              buds,
              {
                duration: 0.25,
                ease: "power2.out",
                opacity: 1,
                scale: 1,
                stagger: 0.04,
              },
              0.78
            );
        },
        container
      );
    }

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none mx-auto w-full max-w-6xl overflow-hidden"
      ref={containerRef}
    >
      <svg
        className="block h-20 w-full sm:h-28 md:h-36"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 1200 180"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M600 0 C600 42, 594 74, 600 116 C604 144, 600 162, 600 178"
          data-bridge-primary="true"
          stroke="var(--color-botanical-root)"
          strokeLinecap="round"
          strokeWidth="3.5"
        />
        <path
          d="M600 18 C550 56, 445 64, 345 92 C275 112, 224 134, 198 178"
          data-bridge-primary="true"
          stroke="var(--color-botanical-root)"
          strokeLinecap="round"
          strokeWidth="3.2"
        />
        <path
          d="M600 18 C652 58, 756 64, 858 94 C928 114, 978 136, 1004 178"
          data-bridge-primary="true"
          stroke="var(--color-botanical-root)"
          strokeLinecap="round"
          strokeWidth="3.2"
        />

        <path
          d="M446 72 C398 94, 354 128, 302 152 C272 166, 244 172, 222 178"
          data-bridge-secondary="true"
          stroke="var(--color-primary)"
          strokeLinecap="round"
          strokeOpacity="0.82"
          strokeWidth="2"
        />
        <path
          d="M322 100 C252 108, 174 120, 118 156 C98 168, 88 174, 78 178"
          data-bridge-secondary="true"
          stroke="var(--color-primary)"
          strokeLinecap="round"
          strokeOpacity="0.65"
          strokeWidth="1.75"
        />
        <path
          d="M600 66 C562 96, 524 124, 488 152 C474 163, 464 170, 456 178"
          data-bridge-secondary="true"
          stroke="var(--color-primary)"
          strokeLinecap="round"
          strokeOpacity="0.75"
          strokeWidth="1.9"
        />
        <path
          d="M600 66 C638 96, 676 124, 712 152 C726 163, 736 170, 744 178"
          data-bridge-secondary="true"
          stroke="var(--color-primary)"
          strokeLinecap="round"
          strokeOpacity="0.75"
          strokeWidth="1.9"
        />
        <path
          d="M754 72 C804 94, 848 128, 900 152 C928 166, 956 172, 978 178"
          data-bridge-secondary="true"
          stroke="var(--color-primary)"
          strokeLinecap="round"
          strokeOpacity="0.82"
          strokeWidth="2"
        />
        <path
          d="M880 100 C950 108, 1026 120, 1082 156 C1102 168, 1112 174, 1122 178"
          data-bridge-secondary="true"
          stroke="var(--color-primary)"
          strokeLinecap="round"
          strokeOpacity="0.65"
          strokeWidth="1.75"
        />

        <circle
          cx="198"
          cy="174"
          data-bridge-bud="true"
          fill="var(--color-botanical-petal)"
          r="4"
          stroke="var(--color-primary)"
          strokeWidth="1.5"
        />
        <circle
          cx="600"
          cy="174"
          data-bridge-bud="true"
          fill="var(--color-botanical-petal)"
          r="4"
          stroke="var(--color-primary)"
          strokeWidth="1.5"
        />
        <circle
          cx="1004"
          cy="174"
          data-bridge-bud="true"
          fill="var(--color-botanical-petal)"
          r="4"
          stroke="var(--color-primary)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
};
