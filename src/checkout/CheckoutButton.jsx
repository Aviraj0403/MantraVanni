import React, { useLayoutEffect, useRef } from "react";

export default function CheckoutButton(props) {
  const slotRef = useRef(null);
  const actionRef = useRef(null);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    const action = actionRef.current;

    // Reserve the original space so docking never changes the scroll position.
    const update = () => {
      const { top, left, width } = slot.getBoundingClientRect();
      const height = action.getBoundingClientRect().height;
      const inset = parseFloat(getComputedStyle(action).bottom);
      const docked = top + height > window.innerHeight - inset;

      slot.style.height = docked ? height + "px" : "";
      action.style.position = docked ? "fixed" : "";
      action.style.left = docked ? left + "px" : "";
      action.style.width = docked ? width + "px" : "";
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(slot);
    observer.observe(action);
    observer.observe(slot.closest("main") || document.body);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={slotRef} data-checkout-action="" className="w-full shrink-0">
      <div
        ref={actionRef}
        className="bottom-[calc(var(--mobile-dock-clearance,0px)+0.75rem)] z-40 flex justify-center rounded-xl bg-brand-bg"
      >
        <button type="button" {...props} />
      </div>
    </div>
  );
}
