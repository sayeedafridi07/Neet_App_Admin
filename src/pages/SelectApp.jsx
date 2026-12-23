import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import logo from "../assets/images/g-logo.png";
import CustomButton from "../components/common/CustomButton";
import ProfileDropdown from "../components/core/auth/ProfileDropDown";
import { getAppBySlug } from "../data/apps";
import { getApps } from "../services/operations/appAPI";

const GRID_CLASS =
  "mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-x-8";

// The API decides which apps are listed; icons and native language names are
// local. Inactive apps are hidden, as the API rejects requests for them, and
// apps without a local entry are skipped, as they have no route.
const withBranding = (apps) =>
  apps.flatMap((app) => {
    const branding = getAppBySlug(app.slug);
    return app.isActive && branding ? [{ ...branding, name: app.name }] : [];
  });

function AppGridSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading apps</span>
      <div className={GRID_CLASS} aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i}>
            <div className="shimmer aspect-square w-full rounded-3xl" />
            <div className="shimmer mx-auto mt-5 h-4 w-3/4 rounded-full" />
            <div className="shimmer mx-auto mt-3 h-3 w-1/2 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

function AppTile({ app }) {
  return (
    <Link
      to={`/${app.slug}/dashboard`}
      className="focus-visible:outline-primary block rounded-3xl text-center focus-visible:outline-2 focus-visible:outline-offset-8"
    >
      <img
        src={app.icon}
        alt=""
        className="aspect-square w-full rounded-3xl object-cover shadow-sm ring-1 ring-black/10"
      />
      <span className="text-text mt-4 block text-base font-bold">
        {app.name}
      </span>
      <span className="text-textSecondary mt-1 block text-sm font-normal">
        {app.exam} · <span lang={app.langCode}>{app.nativeLanguage}</span>
      </span>
    </Link>
  );
}

function SelectApp() {
  const profile = JSON.parse(localStorage.getItem("profile") || "null");

  const {
    data: apps = [],
    isPending,
    isError,
    refetch,
  } = useQuery({
    // The list depends on who is logged in
    queryKey: ["apps", profile?.email],
    queryFn: getApps,
    select: (response) => withBranding(response?.data || []),
    // App Management has a separate cache, so always check for its changes
    staleTime: 0,
  });

  const renderApps = () => {
    if (isPending) return <AppGridSkeleton />;

    if (apps.length === 0) {
      return (
        <div className="flex flex-col items-center py-16 text-center">
          <h2 className="text-text text-lg font-medium">
            {isError ? "Could not load your apps" : "No apps available"}
          </h2>
          <p className="text-textSecondary mt-2 mb-6 text-sm">
            {isError
              ? "Something went wrong. Please try again."
              : "There are no active apps for your account."}
          </p>
          {isError && (
            <CustomButton title="Try Again" onClick={() => refetch()} />
          )}
        </div>
      );
    }

    return (
      <ul className={`group ${GRID_CLASS}`}>
        {apps.map((app) => (
          <li
            key={app.slug}
            className="transition duration-300 group-has-hover:grayscale hover:scale-105 hover:grayscale-0"
          >
            <AppTile app={app} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="bg-background font-roboto min-h-screen">
      <header className="border-border flex items-center justify-between border-b px-4 py-3 sm:px-8">
        <img src={logo} alt="Gemi" className="h-10 w-auto object-cover" />
        {profile && <ProfileDropdown profile={profile} />}
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-10 sm:px-8 sm:py-12">
        <div className="border-border border-b pb-6">
          <h1 className="text-text text-xl font-semibold md:text-3xl">
            Your Gemi Apps
          </h1>
          <p className="text-textSecondary mt-2 text-sm">
            One place for all your learning apps. Choose where you want to
            begin.
          </p>
        </div>

        {renderApps()}
      </main>
    </div>
  );
}

export default SelectApp;
