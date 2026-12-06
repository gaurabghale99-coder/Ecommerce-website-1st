import { Fragment, useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { authDestination } from "../../utils/authNavigation";

export default function RequireAuth({ children }) {
  const { user } = useContext(AuthContext);
  const { pathname, search, hash } = useLocation();
  const returnTo = authDestination(`${pathname}${search}${hash}`);
  return user
    ? <Fragment key={user.id}>{children}</Fragment>
    : <Navigate to="/signin" state={{ returnTo }} replace />;
}
