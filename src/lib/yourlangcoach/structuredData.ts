// schema.org JSON-LD for the static HTML (through prerender.ts): what Yuston is, on the landings, the
// articles and the article lists. Only what the site itself says; no ratings, reviews or awards.
import type { ArticlePage } from "@/lib/yourlangcoach/articles";
import { faqFrom } from "@/lib/yourlangcoach/articles/markdown";
import { ANDROID_URL, IPHONE_URL, PRICING, SITE_URL } from "@/lib/yourlangcoach/content";
import { ylcDict, type YlcLang } from "@/lib/yourlangcoach/i18n";
import { landingPath } from "@/lib/yourlangcoach/landingMeta";

const CONTEXT = "https://schema.org";
const LOGO = `${SITE_URL}/yourlangcoach/yuston-logo-2026-12.png`;
const SAME_AS = ["https://www.instagram.com/yuston.app/", IPHONE_URL, ANDROID_URL];

/** The same object on every page that names it. */
export const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE_URL}/yourlangcoach#organization`,
  name: "Yuston",
  url: `${SITE_URL}/yourlangcoach`,
  logo: LOGO,
  sameAs: SAME_AS,
};

// First name only, with the words of the article bylines; there is no Hebrew article to take them from
const AUTHOR: Record<YlcLang, { name: string; jobTitle?: string }> = {
  en: { name: "Yana", jobTitle: "neuroscientist and language coach" },
  ru: { name: "Яна", jobTitle: "нейробиолог и языковой коуч" },
  he: { name: "Yana" },
};
const author = (lang: YlcLang) => ({ "@type": "Person", ...AUTHOR[lang] });

// UN/CEFACT codes for the billing period
const PERIOD_UNITS: Record<string, string> = { "/ month": "MON", "/ year": "ANN" };

/** One offer per plan of the pricing section, with the price and the plan name shown there. */
const offers = (lang: YlcLang) =>
  PRICING.plans.map((plan, index) => {
    const price = plan.price.replace("US$", "");
    return {
      "@type": "Offer",
      name: ylcDict(lang).pricing.plans[index].name,
      price,
      priceCurrency: "USD",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price,
        priceCurrency: "USD",
        unitCode: PERIOD_UNITS[plan.period],
      },
    };
  });

/** description: the landing's own meta description. */
export const landingStructuredData = (lang: YlcLang, description: string) => {
  const url = `${SITE_URL}${landingPath(lang)}`;
  return [
    {
      "@context": CONTEXT,
      "@graph": [
        ORGANIZATION,
        {
          "@type": "MobileApplication",
          "@id": `${url}#app`,
          name: "Yuston",
          url,
          description,
          inLanguage: lang,
          image: LOGO,
          applicationCategory: "EducationalApplication",
          operatingSystem: "iOS, Android",
          installUrl: [IPHONE_URL, ANDROID_URL],
          sameAs: SAME_AS,
          author: author(lang),
          publisher: { "@id": ORGANIZATION["@id"] },
          offers: offers(lang),
        },
      ],
    },
  ];
};

export const articleStructuredData = ({ lang, path, title, description, published, blocks }: ArticlePage) => {
  const faq = faqFrom(blocks);
  return [
    {
      "@context": CONTEXT,
      "@type": "Article",
      headline: title,
      description,
      inLanguage: lang,
      datePublished: published,
      author: { "@type": "Person", name: AUTHOR[lang].name },
      publisher: ORGANIZATION,
      image: `${SITE_URL}/yourlangcoach/og-image.png`,
      mainEntityOfPage: `${SITE_URL}${path}`,
    },
    ...(faq.length === 0
      ? []
      : [
          {
            "@context": CONTEXT,
            "@type": "FAQPage",
            inLanguage: lang,
            mainEntity: faq.map(({ question, answer }) => ({
              "@type": "Question",
              name: question,
              acceptedAnswer: { "@type": "Answer", text: answer },
            })),
          },
        ]),
  ];
};

/** The list page: its articles in the order shown. */
export const articleListStructuredData = (pages: ArticlePage[]) => [
  {
    "@context": CONTEXT,
    "@type": "ItemList",
    itemListElement: pages.map(({ title, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: title,
      url: `${SITE_URL}${path}`,
    })),
  },
];
