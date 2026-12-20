import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const ScrollToTop = () => {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    document.documentElement.dataset.route = pathname;

    if (hash.length > 1) {
      const targetId = hash.slice(1);
      const target = document.querySelector(`#${targetId}`);

      if (target) {
        target.scrollIntoView({ behavior: "smooth" });

        return;
      }
    }

    window.scrollTo({ behavior: "instant", left: 0, top: 0 });
  }, [hash, pathname]);

  return null;
};
