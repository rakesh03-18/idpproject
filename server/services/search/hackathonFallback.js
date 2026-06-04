import { normalizeLocation } from "./locationUtils.js";

function buildSearchUrl(base, params) {
  const qs = new URLSearchParams(params);
  return `${base}?${qs.toString()}`;
}

export function buildHackathonFallbacks({ location, keyword = "" }) {
  const normalized = normalizeLocation(location);
  const city = normalized.displayCity || location;
  const country = normalized.displayCountry || "India";
  const focus = keyword?.trim() || "tech";
  const query = `${focus} hackathon ${city} ${country}`.trim();

  const platforms = [
    {
      title: `${city} ${focus} hackathons on Unstop`,
      company: "Unstop",
      source: "Unstop",
      applyLink: buildSearchUrl("https://unstop.com/hackathons", { search: query }),
    },
    {
      title: `${city} coding hackathons on Devpost`,
      company: "Devpost",
      source: "Devpost",
      applyLink: buildSearchUrl("https://devpost.com/hackathons", { search: query }),
    },
    {
      title: `${city} developer challenges on HackerEarth`,
      company: "HackerEarth",
      source: "HackerEarth",
      applyLink: "https://www.hackerearth.com/challenges/",
    },
    {
      title: `${city} innovation hackathons on Devfolio`,
      company: "Devfolio",
      source: "Devfolio",
      applyLink: buildSearchUrl("https://devfolio.co/hackathons", { q: query }),
    },
    {
      title: `${city} Web3 hackathons on DoraHacks`,
      company: "DoraHacks",
      source: "DoraHacks",
      applyLink: buildSearchUrl("https://dorahacks.io/hackathon", { search: query }),
    },
    {
      title: `${city} student hackathons on HackerRank`,
      company: "HackerRank",
      source: "HackerRank",
      applyLink: "https://www.hackerrank.com/contests",
    },
    {
      title: `${city} startup hackathons on Startup India`,
      company: "Startup India",
      source: "Startup India",
      applyLink: buildSearchUrl("https://www.startupindia.gov.in/content/sih/en/search.html", {
        query,
      }),
    },
    {
      title: `${city} AI and software hackathons on MLH`,
      company: "Major League Hacking",
      source: "MLH",
      applyLink: "https://mlh.io/seasons",
    },
    {
      title: `${city} open innovation challenges on ChallengeRocket`,
      company: "ChallengeRocket",
      source: "ChallengeRocket",
      applyLink: buildSearchUrl("https://challengerocket.com", { search: query }),
    },
    {
      title: `${city} technology competitions on Skillenza`,
      company: "Skillenza",
      source: "Skillenza",
      applyLink: buildSearchUrl("https://skillenza.com/challenge", { search: query }),
    },
  ];

  return platforms.map((item) => ({
    ...item,
    city,
    state: normalized.displayState,
    country,
    location: [city, normalized.displayState, country].filter(Boolean).join(", "),
    salary: null,
    postedAt: null,
    postedDate: null,
    applyBy: null,
    estimatedApplyBy: null,
    employmentType: "Hackathon",
    remote: null,
    description: "",
    insight:
      "Live JSearch hackathon results are unavailable, so this opens a trusted hackathon platform search for your location.",
    locationScore: 170,
    provider: "fallback",
  }));
}
