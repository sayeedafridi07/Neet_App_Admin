import { useEffect } from "react";

// Shows the selected app's title and favicon on the browser tab, and restores
// the defaults from index.html when leaving the app.
export default function useAppBranding(app) {
  useEffect(() => {
    if (!app) return;

    const iconLink = document.querySelector('link[rel="icon"]');
    const defaultTitle = document.title;
    const defaultIcon = iconLink?.getAttribute("href");

    document.title = `${app.name} | Admin Portal`;
    iconLink?.setAttribute("href", app.favicon);

    return () => {
      document.title = defaultTitle;
      iconLink?.setAttribute("href", defaultIcon);
    };
  }, [app]);
}
