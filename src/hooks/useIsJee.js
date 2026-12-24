import { useParams } from "react-router-dom";
import { getAppBySlug } from "../data/apps";

// True when the app in the current URL is a JEE app
const useIsJee = () => {
  const { appSlug } = useParams();

  return getAppBySlug(appSlug)?.exam === "JEE";
};

export default useIsJee;
