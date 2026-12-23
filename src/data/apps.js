import jeeEnIcon from "../assets/images/apps/jee-en-icon.png";
import jeeEnLogo from "../assets/images/apps/jee-en.png";
import jeeGuIcon from "../assets/images/apps/jee-gu-icon.png";
import jeeGuLogo from "../assets/images/apps/jee-gu.png";
import jeeHiIcon from "../assets/images/apps/jee-hi-icon.png";
import jeeHiLogo from "../assets/images/apps/jee-hi.png";
import neetEnIcon from "../assets/images/apps/neet-en-icon.png";
import neetEnLogo from "../assets/images/apps/neet-en.png";
import neetGuIcon from "../assets/images/apps/neet-gu-icon.png";
import neetGuLogo from "../assets/images/apps/neet-gu.png";
import neetHiIcon from "../assets/images/apps/neet-hi-icon.png";
import neetHiLogo from "../assets/images/apps/neet-hi.png";

// App images live in assets/images/apps. To rebrand an app, overwrite
// its files there: `<slug>-icon.png` (square, app selection tile) and
// `<slug>.png` (wide, about 3:1, transparent background, navbar logo). The
// square icon is also the browser tab `favicon`.
export const APPS = [
  {
    name: "GemiNeet English",
    slug: "neet-en",
    exam: "NEET",
    language: "English",
    nativeLanguage: "English",
    langCode: "en",
    icon: neetEnIcon,
    logo: neetEnLogo,
    favicon: neetEnIcon,
  },
  {
    name: "GemiNeet Gujarati",
    slug: "neet-gu",
    exam: "NEET",
    language: "Gujarati",
    nativeLanguage: "ગુજરાતી",
    langCode: "gu",
    icon: neetGuIcon,
    logo: neetGuLogo,
    favicon: neetGuIcon,
  },
  {
    name: "GemiNeet Hindi",
    slug: "neet-hi",
    exam: "NEET",
    language: "Hindi",
    nativeLanguage: "हिन्दी",
    langCode: "hi",
    icon: neetHiIcon,
    logo: neetHiLogo,
    favicon: neetHiIcon,
  },
  {
    name: "GemiJee English",
    slug: "jee-en",
    exam: "JEE",
    language: "English",
    nativeLanguage: "English",
    langCode: "en",
    icon: jeeEnIcon,
    logo: jeeEnLogo,
    favicon: jeeEnIcon,
  },
  {
    name: "GemiJee Gujarati",
    slug: "jee-gu",
    exam: "JEE",
    language: "Gujarati",
    nativeLanguage: "ગુજરાતી",
    langCode: "gu",
    icon: jeeGuIcon,
    logo: jeeGuLogo,
    favicon: jeeGuIcon,
  },
  {
    name: "GemiJee Hindi",
    slug: "jee-hi",
    exam: "JEE",
    language: "Hindi",
    nativeLanguage: "हिन्दी",
    langCode: "hi",
    icon: jeeHiIcon,
    logo: jeeHiLogo,
    favicon: jeeHiIcon,
  },
];

export const getAppBySlug = (slug) => APPS.find((app) => app.slug === slug);

// The URL (/:appSlug/...) is the single source of truth for the selected app,
// so refreshes, shared links and several tabs on different apps all work.
export const getAppFromPath = (pathname) =>
  getAppBySlug(pathname.split("/")[1]);
