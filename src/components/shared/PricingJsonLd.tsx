const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "BrandId",
  applicationCategory: "DesignApplication",
  operatingSystem: "Web",
  offers: [
    {
      "@type": "Offer",
      name: "Starter",
      price: "0",
      priceCurrency: "XOF",
      description: "Pour démarrer et tester BrandId",
    },
    {
      "@type": "Offer",
      name: "Pro",
      price: "8000",
      priceCurrency: "XOF",
      description: "Pour les agences et freelances",
      priceValidUntil: "2027-12-31",
    },
    {
      "@type": "Offer",
      name: "Studio",
      price: "22000",
      priceCurrency: "XOF",
      description: "Pour les studios et grandes agences",
      priceValidUntil: "2027-12-31",
    },
  ],
};

export function PricingJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
