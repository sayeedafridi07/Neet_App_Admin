import { useQuery } from "@tanstack/react-query";
import { getAppBySlug } from "../data/apps";
import { getApps } from "../services/operations/appAPI";

// The API decides which apps are listed; icons and native language names are
// local. Inactive apps are hidden, as the API rejects requests for them, and
// apps without a local entry are skipped, as they have no route.
const selectApps = (response) =>
  (response?.data || []).flatMap((app) => {
    const branding = getAppBySlug(app.slug);
    return app.isActive && branding ? [{ ...branding, name: app.name }] : [];
  });

// Active apps the logged in admin can open. Use outside AppScope's own query
// client, so the app selection page and the access check share one cache.
export const useMyApps = ({ enabled = true } = {}) => {
  const profile = JSON.parse(localStorage.getItem("profile") || "null");

  return useQuery({
    // The list depends on who is logged in
    queryKey: ["apps", profile?.email],
    queryFn: getApps,
    select: selectApps,
    // App Management has a separate cache, so always check for its changes
    staleTime: 0,
    enabled,
  });
};
