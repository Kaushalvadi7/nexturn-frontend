import { useLayoutEffect, useRef } from "react";
import { AnimatePresence } from "motion/react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import { Outlet, useLocation } from "react-router-dom";
import ContactInfoProvider from "../components/common/ContactInfoProvider";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import useFirstScreenReady from "../hooks/useFirstScreenReady";
import FirstLoader from "../components/animations/FirstLoader";
import ScrollTopButton from "../components/common/ScrollTopButton";
import MobileCtaBar from "../components/common/MobileCtaBar";
import ScrollEffects from "../components/common/ScrollEffects";

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const MainLayout = () => {
  const { pathname } = useLocation();
  const smootherRef = useRef(null);

  // Each page loads behind the logo, which leaves once its first screen is ready
  const { isReady, isFirstLoad } = useFirstScreenReady(pathname);

  useLayoutEffect(() => {
    // Initialize ScrollSmoother first, before any other components try to use it
    smootherRef.current = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.5, // Butter smooth feel
      effects: true, // Enable data-speed/data-lag attributes
      smoothTouch: 0.1, // Smooth scrolling on touch devices
      normalizeScroll: true, // Crucial for fixing mobile address bar issues
    });

    window.smoother = smootherRef.current;

    return () => {
      if (smootherRef.current) {
        smootherRef.current.kill();
      }
    };
  }, []);

  // Recalculate ScrollTrigger on route change and once the first content is in (essential for ScrollSmoother)
  useLayoutEffect(() => {
    ScrollTrigger.refresh();
  }, [pathname, isReady]);

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      <AnimatePresence>{!isReady && isFirstLoad && <FirstLoader key="first-loader" />}</AnimatePresence>
      <ContactInfoProvider>
        {/* GSAP ScrollSmoother Wrappers: Fixed elements can sit inside the wrapper but OUTSIDE content */}
        <div id="smooth-wrapper">
          <Navbar />
          <ScrollTopButton />
          <MobileCtaBar />
          <ScrollEffects />
          <AnimatePresence>{!isReady && !isFirstLoad && <FirstLoader key="page-loader" isPageChange />}</AnimatePresence>
          <div id="smooth-content">
            <Outlet />
            <Footer />
          </div>
        </div>
      </ContactInfoProvider>
    </div>
  );
};

export default MainLayout;
