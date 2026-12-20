import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ExternalLink, MapPin, Sparkles } from "lucide-react";
import type { JSX } from "react";
import { useCallback, useEffect, useRef } from "react";

import {
  FLOWER_PETAL_COLOR_PATH,
  FLOWER_PETAL_OUTLINES_NODE,
  FLOWER_SHADOWS_NODE,
  FLOWER_STAMEN_NODES,
  MAIN_WORDMARK_NODES,
  POINTER_ARROW_MASK_PATH,
  POINTER_ARROW_POINTS,
  POINTER_ROOT_MASK_PATH,
  POINTER_ROOT_PATH,
  ROOT_TENDRILS,
  SOIL_MOUND_PATH,
  SUBHEADING_NODES,
  T_STEM_MASK_PATH,
  T_STEM_PATH,
} from "@/components/hero/vine-artwork-data";
import type { SvgNode } from "@/components/hero/vine-artwork-data";
import { Button } from "@/components/ui/button";
import { STUDIO } from "@/data/studio";

gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger);

ScrollTrigger.config({ ignoreMobileResize: true });

interface PresentationStyle {
  readonly fill?: string;
  readonly stroke?: string;
  readonly strokeMiterlimit?: number;
  readonly strokeWidth?: number;
}

const VINE_STYLES = {
  "cls-1": {
    fill: "var(--color-botanical-gold)",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
    strokeWidth: 0.5,
  },
  "cls-10": {
    fill: "var(--color-botanical-petal)",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
  },
  "cls-11": { fill: "var(--color-botanical-gold)" },
  "cls-12": { fill: "url(#vine-grad-6)" },
  "cls-13": { fill: "url(#vine-grad-1)" },
  "cls-14": { fill: "var(--color-botanical-bone)" },
  "cls-15": { fill: "var(--color-botanical-root)" },
  "cls-16": { fill: "var(--color-botanical-petal)" },
  "cls-2": {
    fill: "url(#vine-grad-5)",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
  },
  "cls-3": {
    fill: "url(#vine-grad-4)",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
  },
  "cls-4": {
    fill: "url(#vine-grad-3)",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
  },
  "cls-5": {
    fill: "url(#vine-grad-2)",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
  },
  "cls-6": {
    fill: "var(--color-botanical-gold-mid)",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
    strokeWidth: 0.5,
  },
  "cls-7": {
    fill: "var(--color-botanical-gold-muted)",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
    strokeWidth: 0.5,
  },
  "cls-8": {
    fill: "var(--color-botanical-ivory)",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
  },
  "cls-9": {
    fill: "none",
    stroke: "var(--color-botanical-ink)",
    strokeMiterlimit: 10,
    strokeWidth: 1.4,
  },
} satisfies Record<string, PresentationStyle>;

const VINE_STYLE_MAP = new Map<string, PresentationStyle>(
  Object.entries(VINE_STYLES)
);

const getPresentation = (
  className: string | undefined
): PresentationStyle | undefined =>
  className === undefined ? undefined : VINE_STYLE_MAP.get(className);

const renderSvgLeaf = (
  node: SvgNode,
  key: string,
  presentation: PresentationStyle | undefined,
  isOutline: boolean
): JSX.Element => {
  const strokeProps = {
    stroke: presentation?.stroke,
    strokeMiterlimit: presentation?.strokeMiterlimit,
    strokeWidth: presentation?.strokeWidth,
  };

  switch (node.tag) {
    case "rect": {
      return (
        <rect
          fill={presentation?.fill}
          height={node.attrs.height}
          key={key}
          transform={node.attrs.transform}
          width={node.attrs.width}
          x={node.attrs.x}
          y={node.attrs.y}
          {...strokeProps}
        />
      );
    }

    case "ellipse": {
      return (
        <ellipse
          cx={node.attrs.cx}
          cy={node.attrs.cy}
          fill={presentation?.fill}
          key={key}
          rx={node.attrs.rx}
          ry={node.attrs.ry}
          transform={node.attrs.transform}
          {...strokeProps}
        />
      );
    }

    case "line": {
      return (
        <line
          data-petal-stroke={isOutline ? "true" : undefined}
          key={key}
          x1={node.attrs.x1}
          x2={node.attrs.x2}
          y1={node.attrs.y1}
          y2={node.attrs.y2}
          {...strokeProps}
        />
      );
    }

    case "polygon": {
      return (
        <polygon
          fill={presentation?.fill ?? "var(--color-botanical-bone)"}
          key={key}
          points={node.attrs.points}
        />
      );
    }

    default: {
      return (
        <path
          d={node.attrs.d}
          data-petal-stroke={isOutline ? "true" : undefined}
          fill={presentation?.fill ?? "var(--color-botanical-ink)"}
          key={key}
          {...strokeProps}
        />
      );
    }
  }
};

const renderSvgNode = (node: SvgNode, keyPrefix: string): JSX.Element => {
  const key =
    node.attrs.id === undefined ? keyPrefix : `${keyPrefix}-${node.attrs.id}`;

  if (node.tag === "g") {
    return (
      <g key={key}>
        {node.children.map((child, idx) =>
          renderSvgNode(child, `${key}-${idx}`)
        )}
      </g>
    );
  }

  return renderSvgLeaf(
    node,
    key,
    getPresentation(node.attrs.className),
    node.attrs.className === "cls-9"
  );
};

const setupHeroAnimations = (
  section: HTMLElement,
  flowerGroup: SVGGElement | null
) => {
  const heroSvg = section.querySelector<SVGSVGElement>(
    "[data-hero-svg='true']"
  );

  const stemMask = section.querySelector<SVGPathElement>(
    "[data-stem-mask='true']"
  );

  const rootMasks = gsap.utils.toArray<SVGPathElement>(
    "[data-root-mask='true']",
    section
  );

  const pointerMask = section.querySelector<SVGPathElement>(
    "[data-pointer-mask='true']"
  );

  const pointerArrowMask = section.querySelector<SVGPathElement>(
    "[data-pointer-arrow-mask='true']"
  );

  const rootsGroup = section.querySelector<SVGGElement>(
    "[data-roots-group='true']"
  );

  const pointerGroup = section.querySelector<SVGGElement>(
    "[data-pointer-group='true']"
  );

  const wordmark = section.querySelector<SVGGElement>(
    "[data-hero-wordmark='true']"
  );

  const soilMound = section.querySelector<SVGPathElement>(
    "[data-soil-mound='true']"
  );

  const petalStrokes = gsap.utils.toArray<SVGGeometryElement>(
    "[data-petal-stroke='true']",
    section
  );

  const stamenGroup = section.querySelector<SVGGElement>(
    "[data-flower-stamens='true']"
  );

  const heroMeta = section.querySelector<HTMLDivElement>(
    "[data-hero-meta='true']"
  );

  const heroActions = section.querySelector<HTMLDivElement>(
    "[data-hero-actions='true']"
  );

  if (stemMask) {
    gsap.set(stemMask, { drawSVG: "0% 0%" });
  }

  if (petalStrokes.length > 0) {
    gsap.set(petalStrokes, { drawSVG: "0% 0%" });
  }

  if (rootMasks.length > 0) {
    gsap.set(rootMasks, { drawSVG: "0% 14%" });
  }

  if (pointerMask) {
    gsap.set(pointerMask, { drawSVG: "0% 10%" });
  }

  if (pointerArrowMask) {
    gsap.set(pointerArrowMask, { drawSVG: "0% 0%" });
  }

  // 1. Entrance choreography: Wordmark + soil anchor -> T-stem rises -> root collar settles -> flower blooms cleanly
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

  if (wordmark) {
    intro.from(wordmark, { duration: 0.6, opacity: 0, y: 12 }, 0);
  }

  if (heroMeta) {
    intro.from(heroMeta, { duration: 0.48, opacity: 0, y: 8 }, 0.06);
  }

  if (soilMound) {
    intro.from(
      soilMound,
      { duration: 0.45, opacity: 0, scaleX: 0.86, svgOrigin: "1620 1090" },
      0.16
    );
  }

  if (rootsGroup || pointerGroup) {
    intro.from(
      [rootsGroup, pointerGroup].filter(Boolean),
      { duration: 0.42, ease: "power2.out", opacity: 0 },
      0.38
    );
  }

  if (stemMask) {
    intro.to(
      stemMask,
      { drawSVG: "0% 100%", duration: 0.72, ease: "power2.out" },
      0.22
    );
  }

  if (flowerGroup) {
    intro.fromTo(
      flowerGroup,
      { opacity: 0 },
      { duration: 0.24, ease: "power1.out", opacity: 1 },
      0.58
    );
    intro.fromTo(
      flowerGroup,
      { rotate: -10, scale: 0.48, svgOrigin: "1568 753" },
      {
        duration: 0.82,
        ease: "power3.out",
        rotate: 0,
        scale: 1,
        svgOrigin: "1568 753",
      },
      0.58
    );
  }

  if (petalStrokes.length > 0) {
    intro.to(
      petalStrokes,
      {
        drawSVG: "0% 100%",
        duration: 0.65,
        ease: "power2.out",
        stagger: 0.035,
      },
      0.64
    );
  }

  if (stamenGroup) {
    intro.from(
      stamenGroup,
      { duration: 0.5, opacity: 0, scale: 0.84, svgOrigin: "1568 753" },
      0.7
    );
  }

  if (heroActions) {
    intro.from(heroActions, { duration: 0.55, opacity: 0, y: 10 }, 0.32);
  }

  // Subtle organic flower sway after initial bloom
  if (flowerGroup) {
    gsap.to(flowerGroup, {
      delay: 1.65,
      duration: 5.5,
      ease: "sine.inOut",
      repeat: -1,
      rotate: 1.3,
      svgOrigin: "1568 753",
      yoyo: true,
    });
  }

  // 2. Scroll-scrubbed root growth driven by SVG height (immune to iPad/iOS Safari address-bar resize)
  const getScrollDistance = () => {
    const svgHeight = heroSvg?.getBoundingClientRect().height ?? 720;
    const isNarrow = window.innerWidth < 768;

    return Math.round(svgHeight * (isNarrow ? 0.82 : 0.56));
  };

  const scrollTl = gsap.timeline({
    scrollTrigger: {
      end: () => `+=${getScrollDistance()}`,
      scrub: 0.55,
      start: "top top",
      trigger: section,
    },
  });

  if (rootMasks.length > 0) {
    scrollTl.to(
      rootMasks,
      { drawSVG: "0% 100%", duration: 0.78, ease: "none", stagger: 0.04 },
      0
    );
  }

  if (pointerMask) {
    scrollTl.to(
      pointerMask,
      { drawSVG: "0% 100%", duration: 0.86, ease: "none" },
      0.02
    );
  }

  if (pointerArrowMask) {
    scrollTl.to(
      pointerArrowMask,
      { drawSVG: "0% 100%", duration: 0.14, ease: "none" },
      0.86
    );
  }
};

export const BloodrootHero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const flowerGroupRef = useRef<SVGGElement>(null);

  const handleFlowerPulse = useCallback(() => {
    const flower = flowerGroupRef.current;

    if (
      !flower ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    gsap.fromTo(
      flower,
      { rotate: -2.2, scale: 1.03 },
      {
        duration: 0.9,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
        rotate: 0,
        scale: 1,
        svgOrigin: "1568 753",
      }
    );
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const mm = gsap.matchMedia();

    if (section) {
      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          setupHeroAnimations(section, flowerGroupRef.current);
        },
        section
      );
    }

    return () => {
      mm.revert();
    };
  }, []);

  const scrollToArtists = useCallback(() => {
    document
      .querySelector("#artists-section")
      ?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <section
      aria-label="Bloodroot Tattoo Collective hero"
      className="relative isolate flex flex-col justify-between overflow-x-clip px-4 pt-20 pb-4 sm:px-6 sm:pt-24 sm:pb-6 lg:px-8"
      ref={sectionRef}
    >
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-144"
      />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center">
        <div
          className="mb-2 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3.5 py-1.5 text-xs tracking-wider text-muted-foreground uppercase backdrop-blur-sm sm:mb-4"
          data-hero-meta="true"
        >
          <MapPin className="size-3.5 text-primary" />
          <span>{STUDIO.cityState}</span>
          <span aria-hidden="true" className="text-border">
            &bull;
          </span>
          <span>By Appointment</span>
        </div>

        <div className="hero-svg-stage relative w-full max-w-3xl lg:max-w-4xl">
          <svg
            aria-label="Bloodroot Tattoo Collective botanical wordmark with blooming bloodroot flower and growing roots"
            className="mx-auto block h-auto w-full select-none"
            data-hero-svg="true"
            role="img"
            viewBox="365 548 1555 1428"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                gradientUnits="userSpaceOnUse"
                id="vine-grad-1"
                x1="1587.62"
                x2="1599.15"
                y1="928.21"
                y2="1103.15"
              >
                <stop offset="0" stopColor="var(--color-botanical-bone)" />
                <stop offset="0.76" stopColor="var(--color-botanical-root)" />
              </linearGradient>
              <linearGradient
                gradientTransform="translate(61.23 83.88) rotate(3.4)"
                gradientUnits="userSpaceOnUse"
                id="vine-grad-2"
                x1="1378.51"
                x2="1543.7"
                y1="604.52"
                y2="604.52"
              >
                <stop offset="0" stopColor="var(--color-botanical-peach)" />
                <stop offset="1" stopColor="var(--color-botanical-ivory)" />
              </linearGradient>
              <linearGradient
                gradientTransform="translate(61.23 83.88) rotate(3.4)"
                gradientUnits="userSpaceOnUse"
                id="vine-grad-3"
                x1="1467.22"
                x2="1549.58"
                y1="633.32"
                y2="633.32"
              >
                <stop offset="0" stopColor="var(--color-botanical-peach)" />
                <stop offset="1" stopColor="var(--color-botanical-ivory)" />
              </linearGradient>
              <linearGradient
                gradientTransform="translate(61.23 83.88) rotate(3.4)"
                gradientUnits="userSpaceOnUse"
                id="vine-grad-4"
                x1="1668.34"
                x2="1633.5"
                y1="549.26"
                y2="500.1"
              >
                <stop offset="0" stopColor="var(--color-botanical-peach)" />
                <stop offset="1" stopColor="var(--color-botanical-ivory)" />
              </linearGradient>
              <linearGradient
                gradientTransform="translate(61.23 83.88) rotate(3.4)"
                gradientUnits="userSpaceOnUse"
                id="vine-grad-5"
                x1="1616.62"
                x2="1581.08"
                y1="596.04"
                y2="556.3"
              >
                <stop offset="0" stopColor="var(--color-botanical-peach)" />
                <stop offset="1" stopColor="var(--color-botanical-ivory)" />
              </linearGradient>
              <linearGradient
                gradientTransform="translate(61.23 83.88) rotate(3.4)"
                gradientUnits="userSpaceOnUse"
                id="vine-grad-6"
                x1="1672.19"
                x2="1529.41"
                y1="808.94"
                y2="545.78"
              >
                <stop offset="0" stopColor="var(--color-botanical-peach)" />
                <stop offset="0.41" stopColor="var(--color-botanical-peach)" />
                <stop
                  offset="0.62"
                  stopColor="var(--color-botanical-peach-mid)"
                />
                <stop
                  offset="0.79"
                  stopColor="var(--color-botanical-peach-soft)"
                />
                <stop offset="0.94" stopColor="var(--color-botanical-cream)" />
                <stop offset="1" stopColor="var(--color-botanical-ivory)" />
              </linearGradient>

              <mask
                height={1550}
                id="vine-stem-mask"
                maskUnits="userSpaceOnUse"
                width={1700}
                x={300}
                y={500}
              >
                <path
                  d={T_STEM_MASK_PATH}
                  data-stem-mask="true"
                  fill="none"
                  stroke="var(--color-mask-visible)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={74}
                />
              </mask>

              {ROOT_TENDRILS.map((root) => (
                <mask
                  height={1550}
                  id={`vine-${root.id}-mask`}
                  key={root.id}
                  maskUnits="userSpaceOnUse"
                  width={1700}
                  x={300}
                  y={500}
                >
                  <path
                    d={root.maskPath}
                    data-root-mask="true"
                    fill="none"
                    stroke="var(--color-mask-visible)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={root.maskWidth}
                  />
                </mask>
              ))}

              <mask
                height={1550}
                id="vine-pointer-mask"
                maskUnits="userSpaceOnUse"
                width={1700}
                x={300}
                y={500}
              >
                <path
                  d={POINTER_ROOT_MASK_PATH}
                  data-pointer-mask="true"
                  fill="none"
                  stroke="var(--color-mask-visible)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={28}
                />
              </mask>

              <mask
                height={1550}
                id="vine-pointer-arrow-mask"
                maskUnits="userSpaceOnUse"
                width={1700}
                x={300}
                y={500}
              >
                <path
                  d={POINTER_ARROW_MASK_PATH}
                  data-pointer-arrow-mask="true"
                  fill="none"
                  stroke="var(--color-mask-visible)"
                  strokeLinecap="butt"
                  strokeWidth={78}
                />
              </mask>
            </defs>

            <g data-hero-wordmark="true">
              <g id="bloodroot-subheading">
                {SUBHEADING_NODES.map((node, idx) =>
                  renderSvgNode(node, `sub-${idx}`)
                )}
              </g>
              <g id="bloodroot-main">
                {MAIN_WORDMARK_NODES.map((node, idx) =>
                  renderSvgNode(node, `main-${idx}`)
                )}
              </g>
            </g>

            <g id="bloodroot-botanical">
              <path
                d={SOIL_MOUND_PATH}
                data-soil-mound="true"
                fill="var(--color-botanical-root)"
              />
              <path
                d={T_STEM_PATH}
                fill="url(#vine-grad-1)"
                mask="url(#vine-stem-mask)"
              />

              <g
                className="cursor-pointer"
                onClick={handleFlowerPulse}
                ref={flowerGroupRef}
              >
                {renderSvgNode(FLOWER_SHADOWS_NODE, "f-shadow")}
                <path d={FLOWER_PETAL_COLOR_PATH} fill="url(#vine-grad-6)" />
                {renderSvgNode(FLOWER_PETAL_OUTLINES_NODE, "f-outline")}
                <g data-flower-stamens="true">
                  {FLOWER_STAMEN_NODES.map((node, idx) =>
                    renderSvgNode(node, `stamen-${idx}`)
                  )}
                </g>
              </g>
            </g>

            <g data-roots-group="true" id="bloodroot-roots">
              {ROOT_TENDRILS.map((root) => (
                <path
                  d={root.d}
                  fill="var(--color-botanical-root)"
                  key={root.id}
                  mask={`url(#vine-${root.id}-mask)`}
                />
              ))}
            </g>

            <g
              className="hidden md:block"
              data-pointer-group="true"
              id="bloodroot-pointer-root"
            >
              <path
                d={POINTER_ROOT_PATH}
                fill="var(--color-botanical-root)"
                mask="url(#vine-pointer-mask)"
              />
              <polygon
                fill="var(--color-botanical-root)"
                mask="url(#vine-pointer-arrow-mask)"
                points={POINTER_ARROW_POINTS}
              />
            </g>
          </svg>

          <div
            className="relative z-10 -mt-36 flex flex-col items-center gap-4 text-center sm:-mt-56 md:absolute md:top-1/2 md:left-0 md:mt-0 md:max-w-sm md:-translate-y-6 md:items-start md:pl-2 md:text-left lg:max-w-md"
            data-hero-actions="true"
          >
            <h1 className="sr-only">
              Bloodroot Tattoo Collective — Morgantown, WV
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Custom tattoo artistry in Morgantown, WV. Scroll to follow the
              roots down to Kelechi, Alex, and Jameson.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <Button
                onClick={scrollToArtists}
                radius="pill"
                size="lg"
                type="button"
              >
                <span>Meet the Artists</span>
                <ArrowDown data-icon="inline-end" />
              </Button>
              <Button
                nativeButton={false}
                render={
                  <a
                    aria-label="Open Studio Consent Form"
                    href={STUDIO.consentFormUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  />
                }
                radius="pill"
                size="lg"
                variant="outline"
              >
                <span>Consent Form</span>
                <ExternalLink data-icon="inline-end" />
              </Button>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" />
              <span>Tap the bloodroot bloom or scroll to grow the roots</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
