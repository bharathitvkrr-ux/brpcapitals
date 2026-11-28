import { Suspense } from "react";
import ApplicationSuccessPage from "../../../components/public/application-success-page";

export default function ApplicationSuccessRoute() {
  return (
    <Suspense fallback={null}>
      <ApplicationSuccessPage />
    </Suspense>
  );
}
