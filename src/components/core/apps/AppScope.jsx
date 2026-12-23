import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import { createQueryClient } from "../../../config/queryClient";
import { getAppBySlug } from "../../../data/apps";
import useAppBranding from "../../../hooks/useAppBranding";
import { useMyApps } from "../../../hooks/useMyApps";
import { usePermissions } from "../../../hooks/usePermissions";
import NotFound from "../../../pages/NotFound";
import CustomButton from "../../common/CustomButton";
import Icon from "../../common/Icon";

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
  const { isSuperAdmin } = usePermissions();
  const app = getAppBySlug(appSlug);

  // Super admins can open every app, including inactive ones, so that App
  // Management stays reachable to reactivate them
  const {
    data: myApps,
    isFetching,
    isError,
    refetch,
  } = useMyApps({ enabled: !!app && !isSuperAdmin });

  const hasAccess =
    !!app && (isSuperAdmin || !!myApps?.some(({ slug }) => slug === appSlug));

  useAppBranding(hasAccess ? app : null);

  if (!app) return <NotFound />;

  if (!hasAccess) {
    // Also covers a cached list that predates the app being assigned
    if (isFetching) {
      return (
        <div
          role="status"
          className="flex min-h-screen items-center justify-center"
        >
          <span className="sr-only">Loading app</span>
          <Icon name="LoaderCircle" className="text-primary animate-spin" />
        </div>
      );
    }

    if (isError) {
      return (
        <div className="font-roboto flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <h1 className="text-text text-xl font-semibold">
            Could not load this app
          </h1>
          <p className="text-textSecondary mt-2 mb-6 text-sm">
            Something went wrong. Please try again.
          </p>
          <CustomButton title="Try Again" onClick={() => refetch()} />
        </div>
      );
    }

    return <NotFound />;
  }

  return (
    <AppQueryProvider key={appSlug}>
      <Outlet />
    </AppQueryProvider>
  );
}

export default AppScope;
