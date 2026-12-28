import raw from "./data/studios.json";
import type { Studio } from "./types";

export const SLUG = "motion-studios-index";

/** In name order. */
export const studios = raw as Studio[];

export const SOURCE = {
  title: "500 Studios",
  by: "School of Motion",
  url: "https://www.schoolofmotion.com/landing-page/500-studios",
};
