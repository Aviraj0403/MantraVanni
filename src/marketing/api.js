import { useSyncExternalStore } from "react";
import { subscribe, isAllowed } from "./engine";

export { track, trackPurchase, orderFields as getOrderMarketing, openBanner as openConsentPreferences } from "./engine";

export const useTrackingAllowed = () => useSyncExternalStore(subscribe, isAllowed);
