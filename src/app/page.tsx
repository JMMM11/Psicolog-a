import type { Metadata } from "next";
import { getAvailability, listAvailableSlots, listServices } from "@/lib/mock-db";
import { Faq } from "@/components/landing/faq";
import { DriftBand } from "@/components/landing/drift-band";
import { Hero } from "@/components/landing/hero";
import { Benefits, BookingCta, PracticeInfo } from "@/components/landing/home-sections";
import { JsonLd } from "@/components/landing/json-ld";
import { Openings, type Opening } from "@/components/landing/openings";
import { Services } from "@/components/landing/services";
import { SiteShell } from "@/components/landing/site-shell";
import { addDays, getClinicDate } from "@/components/lib/format";
import { site } from "@/components/site-config";

export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Primeros huecos libres a partir de mañana (las reservas requieren 24 h de antelación). */
function nextOpenings(serviceId: string, today: string, count = 3): Opening[] {
  const { blockedDates, rules } = getAvailability();
  const openings: Opening[] = [];
  for (let offset = 1; offset <= 21 && openings.length < count; offset++) {
    const date = addDays(today, offset);
    if (blockedDates.some((b) => b.date === date) || !rules.length) continue;
    const slots = listAvailableSlots(date, serviceId);
    // Mostramos como mucho dos horarios por día para que se vean días distintos.
    for (const time of slots.slice(0, 2)) if (openings.length < count) openings.push({ date, time });
  }
  return openings;
}

export default function HomePage() {
  const today = getClinicDate();
  const services = listServices().filter((s) => s.active);
  const featured = services.find((s) => s.id === "primera-consulta") ?? services[0] ?? null;
  const openings = featured ? nextOpenings(featured.id, today) : [];

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalBusiness",
      "@id": `${site.url}/#consultorio`,
      name: site.title,
      description: site.description,
      url: site.url,
      telephone: site.phoneE164,
      email: site.email,
      image: `${site.url}/opengraph-image`,
      logo: `${site.url}/icon.svg`,
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        streetAddress: site.address.street,
        addressLocality: site.address.city,
        addressRegion: site.address.region,
        addressCountry: site.address.country,
      },
      openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" }],
      makesOffer: services.map((service) => ({
        "@type": "Offer",
        price: service.price,
        priceCurrency: "USD",
        itemOffered: { "@type": "Service", name: service.name, description: service.description },
      })),
    },
    { "@context": "https://schema.org", "@type": "WebSite", name: site.title, url: site.url, inLanguage: "es" },
  ];

  return (
    <SiteShell>
      <JsonLd data={structuredData} />
      <Hero />
      <Benefits />
      <PracticeInfo />
      <DriftBand />
      <Services services={services}>
        {featured && <Openings openings={openings} service={featured} today={today} />}
      </Services>
      <BookingCta />
      <Faq />
    </SiteShell>
  );
}
