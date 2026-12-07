import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ChitSchemeDetailPage from "../../../../components/public/chit-scheme-detail-page";
import { chitSchemes } from "../../../../features/schemes/data/schemes.static";

type ChitSchemeDetailsRouteProps = {
  params: Promise<{ schemeId: string }>;
};

export function generateStaticParams() {
  return chitSchemes.map((scheme) => ({ schemeId: scheme.id }));
}

export async function generateMetadata({
  params,
}: ChitSchemeDetailsRouteProps): Promise<Metadata> {
  const { schemeId } = await params;
  const scheme = chitSchemes.find((item) => item.id === schemeId);

  if (!scheme) {
    notFound();
  }

  return {
    title: scheme.name.en,
    description: `Full 10-month schedule for ${scheme.name.en}.`,
  };
}

export default async function ChitSchemeDetailsRoute({
  params,
}: ChitSchemeDetailsRouteProps) {
  const { schemeId } = await params;
  const scheme = chitSchemes.find((item) => item.id === schemeId);

  if (!scheme) {
    notFound();
  }

  return <ChitSchemeDetailPage scheme={scheme} />;
}
