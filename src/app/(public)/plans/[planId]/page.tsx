import { Suspense } from "react";
import { notFound } from "next/navigation";
import PlanDetailPage from "../../../../components/public/plan-detail-page";
import { plans } from "../../../../features/plans/data/plans.static";

type PlanDetailsRouteProps = {
  params: Promise<{ planId: string }>;
};

export function generateStaticParams() {
  return plans.map((plan) => ({ planId: plan.id }));
}

export default function PlanDetailsRoute({
  params,
}: PlanDetailsRouteProps) {
  return (
    <Suspense fallback={null}>
      <PlanDetailsContent params={params} />
    </Suspense>
  );
}

async function PlanDetailsContent({ params }: PlanDetailsRouteProps) {
  const { planId } = await params;
  const plan = plans.find((item) => item.id === planId);

  if (!plan) {
    notFound();
  }

  return <PlanDetailPage plan={plan} />;
}
