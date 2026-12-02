import { useEffect, useState } from "react";

export function useScreenSize() {
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia("(max-width: 1200px)").matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1200px)");

    function handleMediaChange(event: MediaQueryListEvent) {
      setIsMobile(event.matches);
    }

    mediaQuery.addEventListener("change", handleMediaChange);

    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
    };
  }, []);

  return { isMobile };
}
