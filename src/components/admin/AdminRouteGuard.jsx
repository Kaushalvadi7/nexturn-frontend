import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import FirstLoader from "../animations/FirstLoader";
import useFirstScreenReady from "../../hooks/useFirstScreenReady";
import { getAdminSession } from "../../lib/api";

const AdminRouteGuard = () => {
  const [status, setStatus] = useState("checking");
  const location = useLocation();
  const { isReady, isFirstLoad } = useFirstScreenReady(location.pathname);

  useEffect(() => {
    let isActive = true;

    const verify = async () => {
      try {
        await getAdminSession();
        if (isActive) setStatus("authenticated");
      } catch {
        if (isActive) setStatus("unauthenticated");
      }
    };

    verify();
    return () => {
      isActive = false;
    };
  }, [location.pathname]);

  if (status === "unauthenticated") {
    return <Navigate to="/admin/login" replace />;
  }

  const isLoading = status === "checking" || !isReady;

  return (
    <>
      {status === "authenticated" && (
        <div className="admin-shell xl:pl-72 min-h-screen bg-surface">
          <Outlet />
        </div>
      )}
      <AnimatePresence>
        {isLoading && (
          <FirstLoader
            key={isFirstLoad ? "first-loader" : "page-loader"}
            isPageChange={!isFirstLoad}
            className={isFirstLoad ? "" : "xl:left-72"}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default AdminRouteGuard;
