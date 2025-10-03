import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// This component will automatically scroll the page to the top on any route change.
function ScrollToTop() {
  // Get the current location object, which contains the pathname
  const { pathname } = useLocation();

  // useEffect hook will run every time the pathname changes
  useEffect(() => {
    // Scroll the window to the top left corner (coordinates 0, 0)
    window.scrollTo(0, 0);
  }, [pathname]); // The dependency array ensures this effect runs only when the URL path changes

  // This component doesn't render anything, it just performs an action
  return null;
}

export default ScrollToTop;
