import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import { createQueryClient } from "../../../config/queryClient";
import { getAppBySlug } from "../../../data/apps";
import useAppBranding from "../../../hooks/useAppBranding";
import NotFound from "../../../pages/NotFound";

// Query keys don't include the app, so each app gets its own cache. Otherwise
// switching apps would show the previous app's data.
function AppQueryProvider({ children }) {
  const [client] = useState(createQueryClient);

  // Also cancels pending retries, which would go out with the next app's header
  useEffect(() => () => client.clear(), [client]);

  return (
    <QueryClientProvider client={client}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

function AppScope() {
  const { appSlug } = useParams();
  const app = getAppBySlug(appSlug);

  useAppBranding(app);

  if (!app) return <NotFound />;

  return (
    <AppQueryProvider key={appSlug}>
      <Outlet />
    </AppQueryProvider>
  );
}

export default AppScope;
