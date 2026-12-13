import React, { lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPublicSettings } from "../services/settingsApi";

const MarketingRoot = lazy(() => import("./MarketingRoot.jsx"));

/** Wait for store settings and respect the marketing switch before loading Meta. */
export default function MarketingProvider() {
  const { data } = useQuery({
    queryKey: ["publicSettings"],
    queryFn: getPublicSettings,
    staleTime: 5 * 60 * 1000,
  });
  const m = data?.marketing;
  if (m?.enabled !== true) return null;
  return (
    <Suspense fallback={null}>
      <MarketingRoot consentRequired={!!m.consentRequired} />
    </Suspense>
  );
}
