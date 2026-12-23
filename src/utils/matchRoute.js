// utils/matchRoute.js
import { matchPath } from "react-router-dom";

const DASHBOARD_PATH = "/:appSlug/dashboard";

// `route` is relative to the dashboard; "." is the dashboard home
export const matchRoute = (route, pathname) => {
  if (!route) return false;

  // Dashboard home should match ONLY exactly
  if (route === ".") {
    return !!matchPath({ path: DASHBOARD_PATH, end: true }, pathname);
  }

  return !!matchPath(
    { path: `${DASHBOARD_PATH}/${route}`, end: false },
    pathname,
  );
};
