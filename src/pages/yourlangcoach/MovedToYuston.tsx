import { useEffect } from "react";
import { YUSTON_URL } from "@/lib/yourlangcoach/content";

/** The landing and the articles live at yuston.app; the build writes the same redirect as static pages. */
export const movedUrl = ({ pathname, search, hash }: Pick<Location, "pathname" | "search" | "hash">) =>
  `${YUSTON_URL}${pathname.replace(/^\/yourlangcoach\/?/, "/").replace(/(.)\/$/, "$1")}${search}${hash}`;

const MovedToYuston = () => {
  useEffect(() => window.location.replace(movedUrl(window.location)), []);
  return null;
};

export default MovedToYuston;
