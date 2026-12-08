
import { useEffect, useState } from "react";

export function useScreenSize() {
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia("(max-width: 600px)").matches,
  );

  const [isTablet, setIsTablet] = useState(
    () =>
      window.matchMedia("(min-width: 601px) and (max-width: 1428px)")
        .matches,
  );

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 600px)");
    const tabletQuery = window.matchMedia(
      "(min-width: 601px) and (max-width: 1428px)",
    );

    function handleMobileChange(event: MediaQueryListEvent) {
      setIsMobile(event.matches);
    }

    function handleTabletChange(event: MediaQueryListEvent) {
      setIsTablet(event.matches);
    }

    mobileQuery.addEventListener("change", handleMobileChange);
    tabletQuery.addEventListener("change", handleTabletChange);

    return () => {
      mobileQuery.removeEventListener("change", handleMobileChange);
      tabletQuery.removeEventListener("change", handleTabletChange);
    };
  }, []);

  return { isMobile, isTablet };
}
