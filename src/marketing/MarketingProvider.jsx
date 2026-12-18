import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getPublicSettings } from "../services/settingsApi";
import MarketingRoot from "./MarketingRoot.jsx";

/** The storefront has its own Pixel. Only mirror events when the CRM enables marketing. */
export default function MarketingProvider() {
  const { data, isPending } = useQuery({
    queryKey: ["publicSettings"],
    queryFn: getPublicSettings,
    staleTime: 5 * 60 * 1000,
  });
  if (isPending) return null;
  const m = data?.marketing;
  const serverEnabled = m?.enabled === true;
  return (
    <MarketingRoot
      serverEnabled={serverEnabled}
      consentRequired={!serverEnabled || m.consentRequired !== false}
    />
  );
}
