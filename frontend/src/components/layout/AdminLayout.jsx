import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { gsap } from "gsap";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pageMotionRef = useRef(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const container = pageMotionRef.current;
    const page = container?.firstElementChild;

    if (!page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const targets = Array.from(page.children).filter(
      (element) => !element.classList.contains("hidden"),
    );
    const animationTargets = targets.length ? targets : [page];
    const context = gsap.context(() => {
      gsap.fromTo(
        animationTargets,
        { autoAlpha: 0, y: 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.055,
          ease: "power2.out",
          clearProps: "opacity,transform,visibility",
        },
      );
    }, container);

    return () => context.revert();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function resetNavigation() {
      if (desktop.matches) setMobileOpen(false);
      else setCollapsed(false);
    }
    desktop.addEventListener("change", resetNavigation);
    return () => desktop.removeEventListener("change", resetNavigation);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function closeMenu(event) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", closeMenu);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", closeMenu);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const container = pageMotionRef.current;
    if (!container) return undefined;

    const getRowFromEvent = (event) => {
      if (!(event.target instanceof Element)) return null;
      const row = event.target.closest("tbody tr");
      return row && container.contains(row) ? row : null;
    };

    const animateRow = (row, isHovered) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.killTweensOf(row);
      gsap.to(row, {
        y: isHovered ? -2.5 : 0,
        scale: isHovered ? 1.006 : 1,
        filter: isHovered
          ? "drop-shadow(0 3px 4px rgba(41, 41, 41, 0.14))"
          : "drop-shadow(0 0 0 rgba(41, 41, 41, 0))",
        duration: isHovered ? 0.18 : 0.2,
        ease: "power2.out",
        overwrite: true,
        onComplete: () => {
          if (!isHovered) gsap.set(row, { clearProps: "filter,transform" });
        },
      });
    };

    const handlePointerOver = (event) => {
      if (event.pointerType === "touch") return;
      const row = getRowFromEvent(event);
      if (!row || (event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) {
        return;
      }
      animateRow(row, true);
    };

    const handlePointerOut = (event) => {
      const row = getRowFromEvent(event);
      if (!row || (event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) {
        return;
      }
      animateRow(row, false);
    };

    container.addEventListener("pointerover", handlePointerOver);
    container.addEventListener("pointerout", handlePointerOut);

    return () => {
      container.removeEventListener("pointerover", handlePointerOver);
      container.removeEventListener("pointerout", handlePointerOut);
      gsap.killTweensOf(container.querySelectorAll("tbody tr"));
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--color-workspace)]">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div
        className={`min-h-screen transition-all duration-300 ${
          collapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        <Navbar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        <main className="workspace min-h-[calc(100dvh-60px)] p-3 sm:min-h-[calc(100dvh-76px)] sm:p-4 xl:p-7">
          <div className="min-h-[calc(100vh-110px)] rounded-[24px] bg-[var(--color-surface)] sm:rounded-[30px] sm:p-4 sm:shadow-sm xl:p-8">
            <div ref={pageMotionRef} className="min-h-[calc(100vh-158px)]">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;