import { Navigate, useLocation } from "react-router-dom";
import { Fragment } from "react";

function RouteGuard({ authenticated, user, element }) {
  const location = useLocation();

  // Not authenticated → redirect to login
  if (!authenticated && !location.pathname.includes("/auth")) {
    return <Navigate to="/auth" />;
  }

  // Authenticated + on auth page → redirect by role
  if (authenticated && location.pathname.includes("/auth")) {
    return <Navigate to={user?.role === "instructor" ? "/instructor" : "/"} />;
  }

  // Non-instructor trying to access instructor routes → redirect home
  if (
    authenticated &&
    user?.role !== "instructor" &&
    location.pathname.includes("/instructor")
  ) {
    return <Navigate to="/" />;
  }

  return <Fragment>{element}</Fragment>;
}

export default RouteGuard;