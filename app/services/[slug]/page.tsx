import type { Metadata } from "next";
import { SERVICES } from "@/lib/constants";
import { JsonLd } from "@/components/seo/JsonLd";
import { getServiceSchema } from "@/lib/seo/schema";
import ServiceDetailClient from "./ServiceDetailClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const service = SERVICES.find((s) => s.slug === resolvedParams.slug);
  if (!service) {
    return { title: "Service Not Found" };
  }
  return {
    title: service.title,
    description: service.description,
    alternates: {
      canonical: `/services/${resolvedParams.slug}`,
    },
    openGraph: {
      title: `${service.title} | Care Business Group`,
      description: service.shortDesc,
      images: service.image ? [{ url: service.image }] : undefined,
    },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const resolvedParams = await params;
  const service = SERVICES.find((s) => s.slug === resolvedParams.slug);
  const serviceSchema = service ? getServiceSchema(service) : null;

  return (
    <>
      {serviceSchema && <JsonLd data={serviceSchema} />}
      <ServiceDetailClient params={resolvedParams} />
    </>
  );
}

