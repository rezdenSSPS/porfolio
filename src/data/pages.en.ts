/**
 * Head tags for the English pages (/en/...), read by the server and the sitemap like the
 * Czech routeMeta in pages.ts. Prices come from pricing.en.ts.
 */
import type { RouteMeta } from "./pages";
import { enPricing, usd } from "./pricing.en";

export function enRouteMeta(siteUrl: string): RouteMeta[] {
  const provider = { "@type": "Person", name: "Denis Řezníček", url: `${siteUrl}/en` };
  return [
    {
      path: "/en",
      h1: "I design and build websites and web apps for small businesses",
      title: "Denis Řezníček | Freelance Web Designer & Developer for Small Businesses",
      description: `Custom websites, web apps and mobile apps for small businesses, built with React and TypeScript. Fixed price up front, websites from ${usd(enPricing.website)}.`,
      ogImage: "/og/home.png",
      changefreq: "weekly",
      priority: 1,
      jsonLd: [
        {
          "@type": "ProfessionalService",
          name: "Denis Řezníček, web design and development",
          description: "Custom websites, web apps and mobile apps for small businesses.",
          provider,
          url: `${siteUrl}/en`,
          areaServed: [{ "@type": "Country", name: "United States" }, { "@type": "Country", name: "Czech Republic" }],
          availableLanguage: ["English", "Czech"],
          priceRange: `${usd(enPricing.website)}+`,
        },
      ],
    },
    {
      path: "/en/services",
      h1: "What I can build for you",
      title: "Services and Pricing | Denis Řezníček",
      description: `Websites from ${usd(enPricing.website)}, mobile apps from ${usd(enPricing.mobileApp)} and custom internal tools. Fixed quote before any work starts, prices in US dollars.`,
      ogImage: "/og/services.png",
      changefreq: "monthly",
      priority: 0.9,
      jsonLd: [
        {
          "@type": "Service",
          name: "Website development",
          provider,
          url: `${siteUrl}/en/services`,
          offers: { "@type": "Offer", priceCurrency: "USD", priceSpecification: { "@type": "PriceSpecification", minPrice: enPricing.website, priceCurrency: "USD" } },
        },
        {
          "@type": "Service",
          name: "Mobile app development",
          provider,
          url: `${siteUrl}/en/services`,
          offers: { "@type": "Offer", priceCurrency: "USD", priceSpecification: { "@type": "PriceSpecification", minPrice: enPricing.mobileApp, priceCurrency: "USD" } },
        },
      ],
    },
    {
      path: "/en/projects",
      h1: "Websites and apps I've built",
      title: "Work | Denis Řezníček",
      description: "Finished websites and apps: a real estate agent's site with its own admin, time tracking for a brewery, courier shift scheduling with an iOS app, and more.",
      ogImage: "/og/home.png",
      changefreq: "weekly",
      priority: 0.9,
    },
    {
      path: "/en/about",
      h1: "I'm Denis, and I build websites that work for businesses",
      title: "About | Denis Řezníček",
      description: "Freelance web developer based in Prague, focused on React, Next.js and TypeScript. How I work with US clients and why you'd work directly with me.",
      ogImage: "/og/home.png",
      changefreq: "monthly",
      priority: 0.7,
    },
    {
      path: "/en/contact",
      h1: "Let's build something together",
      title: "Contact | Denis Řezníček",
      description: "Tell me about your project and get a ballpark price within 24 hours.",
      ogImage: "/og/home.png",
      changefreq: "monthly",
      priority: 0.7,
    },
  ];
}
