import type { RouterData } from "../types.js";
import { get } from "../utils/getData.js";
import { load } from "cheerio";
import type { RouterType } from "../router.types.js";

export const handleRoute = async (_: undefined, noCache: boolean) => {
  const listData = await getList(noCache);
  const routeData: RouterData = {
    name: "theverge",
    title: "The Verge",
    type: "Today",
    description: "The Verge is an American technology news website.",
    link: "https://www.theverge.com/",
    total: listData.data?.length || 0,
    ...listData,
  };
  return routeData;
};

const getList = async (noCache: boolean) => {
  const baseUrl = "https://www.theverge.com/";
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
    const stories: RouterType["theverge"][] = [];

    $("div.duet--content-cards--content-card").each((_, el) => {
      const path = $(el).find("a").attr("href");
      const title = $(el).find("h2").text().trim();
      const id = path;
      const img = $(el).find("img").attr("src");

      if (path && id && title) {
        stories.push({
          id,
          title,
          url: path,
          mobileUrl: path,
          img,
        });
      }
    });

    return {
      ...result,
      data: stories,
    };
  } catch (error) {
    throw new Error(`Failed to parse The Verge HTML: ${error}`);
  }
};
