import { ANDROID_URL, IPHONE_URL } from "@/lib/yourlangcoach/content";
import { isIosDevice } from "@/lib/yourlangcoach/iosCodeMarker";

/** The store of the visitor's own phone or tablet; null on a computer. */
export const visitorStoreUrl = (): string | null => {
  if (isIosDevice()) return IPHONE_URL;
  return typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent ?? "") ? ANDROID_URL : null;
};
