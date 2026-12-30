import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import {
  getUserId,
  getUserRole,
  isUserLoggedIn,
} from "../../features/User/UserDetails";

export const buildLoginRedirectTarget = (targetPath) => {
  const safeTarget =
    typeof targetPath === "string" &&
    targetPath.startsWith("/") &&
    !targetPath.startsWith("//")
      ? targetPath
      : "/profile";
  return `/login?redirect=${encodeURIComponent(safeTarget)}`;
};

export const resolveOwnProfileRoute = (search = "") => {
  const userId = getUserId();
  const role = getUserRole();
  if (!userId) return "/";

  let baseRoute = `/profile/user/${userId}`;
  if (role === "Organization") {
    baseRoute = `/profile/organization/${userId}`;
  } else if (role === "Club") {
    baseRoute = `/profile/club/${userId}`;
  }

  const params = new URLSearchParams(search || "");
  const section = params.get("section");
  const isStudentOrAlumni = role === "User" || role === "Alumni";

  if (section === "edit-resume" && isStudentOrAlumni) {
    return `${baseRoute}/edit-profile#upload-resume`;
  }
  if (section === "edit-profile") {
    return `${baseRoute}/edit-profile`;
  }
  return baseRoute;
};

/**
 * Scoped entry point for /profile links (e.g. from email CTAs):
 * redirects authenticated users to their personal dashboard/section, or
 * sends unauthenticated visitors through /login and returns them cleanly.
 */
const ProfileEntryRedirect = () => {
  const location = useLocation();
  const loggedIn = isUserLoggedIn() && Boolean(getUserId());
  const intendedPath = `${location.pathname}${location.search}${location.hash}`;

  useEffect(() => {
    if (!loggedIn) {
      try {
        sessionStorage.setItem("redirectToAuth", "true");
        sessionStorage.setItem("redirectToAuthLink", intendedPath || "/profile");
      } catch (_e) {}
    }
  }, [loggedIn, intendedPath]);

  if (!loggedIn) {
    return <Navigate to={buildLoginRedirectTarget(intendedPath)} replace />;
  }

  return <Navigate to={resolveOwnProfileRoute(location.search)} replace />;
};

export default ProfileEntryRedirect;
