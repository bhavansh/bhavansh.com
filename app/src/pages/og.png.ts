import type { APIRoute } from "astro";
import { renderOgImage } from "@/utils/ogImage";
import config from "@/config";

export const GET: APIRoute = () =>
  renderOgImage({
    title: config.site.title,
    label: "Pune, India",
    description: "Backend engineer · Payments · Distributed systems",
    byline: "",
    accentStop: true,
    hideTopName: true,
  });
