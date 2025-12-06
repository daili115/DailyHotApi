import type { RouterData } from "../types.js";
import { get } from "../utils/getData.js";
import { load } from "cheerio";
import type { RouterType } from "../router.types.js";

export const handleRoute = async (_: undefined, noCache: boolean) => {
  const listData = await getList(noCache);
  const routeData: RouterData = {
    name: "bbc",
    title: "BBC",
    type: "News",
    description: "BBC News",
    link: "https://www.bbc.com/news",
    total: listData.data?.length || 0,
    ...listData,
  };
  return routeData;
};

const getList = async (noCache: boolean) => {
  const baseUrl = "https://www.bbc.com/news";
  const result = await get({
    url: baseUrl,
    noCache,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
    },
  });

  try {
    const $ = load(result.data);
    const stories: RouterType["bbc"][] = [];

    $("div[data-testid*=\"dundee-card\"]").each((_, el) => {
      const path = $(el).find("a").attr("href");
      const title = $(el).find("h2").text().trim();
      const id = path;
      const img = $(el).find("img").attr("src");

      if (path && id && title) {
        stories.push({
          id,
          title,
          url: `https://www.bbc.com${path}`,
          mobileUrl: `https://www.bbc.com${path}`,
          img,
        });
      }
    });

    return {
      ...result,
      data: stories,
    };
  } catch (error) {
    throw new Error(`Failed to parse BBC HTML: ${error}`);
  }
};
