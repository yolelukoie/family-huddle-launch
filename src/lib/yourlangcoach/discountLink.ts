import { ANDROID_URL } from "@/lib/yourlangcoach/content";

/**
 * Blogger discount links (plan analyst-blogger-discount-link-site-2026-12-05). The shared link is
 * https://familyhuddletasks.com/yourlangcoach/d/?c=CODE (public/yourlangcoach/d/index.html sends phones straight to
 * their store; its script builds the same URLs). The Yuston app reads "discount=<code>" from the install referrer.
 */

/** Apple ID of the Yuston listing (as IPHONE_URL in content.ts). */
export const YUSTON_APPLE_ID = "6765670414";

/** The code as the app stores it: A-Z and 0-9, capitals, 4 to 24 characters; "" when it is not a code. */
export const cleanDiscountCode = (raw: string): string => {
  const code = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z0-9]{4,24}$/.test(code) ? code : "";
};

/** Apple's offer-code page for Yuston with the code filled in (works before the app is installed). */
export const appleOfferCodeUrl = (code: string): string =>
  `https://apps.apple.com/redeem?ctx=offercodes&id=${YUSTON_APPLE_ID}&code=${encodeURIComponent(code)}`;

/** Google Play with the code in the install referrer. */
export const playDiscountUrl = (code: string): string =>
  `${ANDROID_URL}&referrer=${encodeURIComponent(`discount=${code}`)}`;
