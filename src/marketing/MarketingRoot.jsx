import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";
import * as engine from "./engine";
import ConsentBanner from "./ConsentBanner.jsx";
import { captureAttribution } from "./attribution";

export default function MarketingRoot({ consentRequired, serverEnabled }) {
  const { pathname, search } = useLocation();
  useSyncExternalStore(engine.subscribe, engine.getSnapshot);
  const st = engine.getState();
  const lastKey = useRef("");

  useEffect(() => {
    try {
      engine.initEngine({ consentRequired, serverEnabled });
    } catch { /* ignore */ }
  }, [consentRequired, serverEnabled]);

  const allowed = engine.isAllowed();
  useEffect(() => {
    try {
      if (!allowed) return;
      if (serverEnabled) captureAttribution();
      const key = pathname + search;
      if (lastKey.current === key) return;
      lastKey.current = key;
      engine.track("PageView");
    } catch { /* ignore */ }
  }, [pathname, search, allowed, serverEnabled]);

  if (!st.bannerOpen) return null;
  return (
    <ConsentBanner
      current={st.consent}
      onAccept={() => engine.setConsent("accept")}
      onDecline={() => engine.setConsent("decline")}
      onDismiss={engine.dismissBanner}
    />
  );
}
