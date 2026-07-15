import { useEffect } from "react";
import { useLocation } from "react-router";
import { scrollToTop } from "../lib/utils";

/** Remonte en haut de page à chaque changement de route. */
export function useScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Instantané pour contourner le scroll-behavior smooth global.
    scrollToTop("instant");
  }, [pathname]);
}
