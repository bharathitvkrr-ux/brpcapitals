import { Suspense } from "react";
import { notFound } from "next/navigation";
import ApplicationPage from "../../../../components/public/application-page";
import { plans } from "../../../../features/plans/data/plans.static";

type ApplyPlanRouteProps = {
  params: Promise<{ planId: string }>;
};

export function generateStaticParams() {
  return plans.map((plan) => ({ planId: plan.id }));
}

export default function ApplyPlanRoute({
  params,
}: ApplyPlanRouteProps) {
  return (
    <Suspense fallback={null}>
      <ApplyPlanContent params={params} />
    </Suspense>
  );
}

async function ApplyPlanContent({ params }: ApplyPlanRouteProps) {
  const { planId } = await params;
  const selectedPlan = plans.find((plan) => plan.id === planId);

  if (!selectedPlan) {
    notFound();
  }

  return <ApplicationPage key={selectedPlan.id} initialPlan={selectedPlan} />;
}
