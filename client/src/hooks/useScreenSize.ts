
import { useEffect, useState } from "react";

export function useScreenSize() {
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia("(max-width: 710px)").matches,
  );

  const [isTablet, setIsTablet] = useState(
    () =>
      window.matchMedia("(min-width: 711px) and (max-width: 1455px)")
        .matches,
  );

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 710px)");
    const tabletQuery = window.matchMedia(
      "(min-width: 711px) and (max-width: 1455px)",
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
