import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const ScrollToTop = () => {
  const location = useLocation();

  useEffect(() => {
    const { hash, pathname } = location;
    document.documentElement.dataset.route = pathname;

    if (hash.length > 1) {
      const targetId = hash.slice(1);
      const target = document.querySelector(`#${CSS.escape(targetId)}`);

      if (target) {
        target.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });

        return;
      }
    }

    window.scrollTo({ behavior: "instant", left: 0, top: 0 });
  }, [location]);

  return null;
};
