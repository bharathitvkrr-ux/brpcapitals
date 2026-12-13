import { Suspense } from "react";
import { notFound } from "next/navigation";
import ApplicationPage from "../../../components/public/application-page";
import { schemes } from "../../../features/schemes/data/schemes.static";

type ApplyRouteProps = {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
};

export default function ApplyRoute({ searchParams }: ApplyRouteProps) {
  return (
    <Suspense
      fallback={
        <main className="application-page" aria-busy="true">
          <section className="section cream" />
        </main>
      }
    >
      <ApplyContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ApplyContent({ searchParams }: ApplyRouteProps) {
  const params = await searchParams;

  if (params.schemeId === undefined) {
    return <ApplicationPage key="apply" />;
  }

  if (typeof params.schemeId !== "string" || params.planId !== undefined) {
    notFound();
  }

  const selectedScheme = schemes.find(
    (scheme) => scheme.id === params.schemeId,
  );

  if (!selectedScheme) {
    notFound();
  }

  return (
    <ApplicationPage
      key={selectedScheme.id}
      initialScheme={selectedScheme}
    />
  );
}
