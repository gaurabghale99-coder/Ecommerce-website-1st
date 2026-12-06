import { useContext, useRef, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import FormField from "./FormField";
import Spinner from "./Spinner";
import { AuthContext } from "../../context/AuthContext";
import { authDestination } from "../../utils/authNavigation";

export default function AuthForm({ register = false, modal = false, onSwitchMode }) {
  const {
    user, register: registerAccount, login, storageError,
  } = useContext(AuthContext);
  const { state } = useLocation();
  const returnTo = authDestination(state?.returnTo);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    setMessage("");
    const form = event.currentTarget
    if (register) {
      form.elements.fullName.value = form.elements.fullName.value.trim();
    }
    form.elements.email.value = form.elements.email.value.trim();
    const invalid = [...form.elements].filter(
      (field) => field.willValidate && !field.validity.valid,
    );
    const nextErrors = Object.fromEntries(
      invalid.map((field) => [field.name, field.validationMessage]),
    );
    if (
      register &&
      form.elements.password.value !== form.elements.confirmPassword.value
    )
      nextErrors.confirmPassword = "Your passwords do not match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      form.elements[Object.keys(nextErrors)[0]]?.focus();
      return;
    }
    submitting.current = true;
    setPending(true);
    try {
      const details = Object.fromEntries(new FormData(form));
      await (register ? registerAccount(details) : login(details));
    } catch (error) {
      if (error.field) {
        setErrors({ [error.field]: error.message });
        requestAnimationFrame(() => form.elements[error.field]?.focus());
      } else {
        setMessage(error.message || "Account access failed. Please try again.");
      }
    } finally {
      submitting.current = false;
      setPending(false);
    }
  };
  const clearError = (event) => {
    setMessage("");
    if (errors[event.target.name])
      setErrors((current) => ({ ...current, [event.target.name]: undefined }));
  };
  if (user) return modal ? null : <Navigate to={returnTo} replace />;
  return (
    <div className={modal ? "" : "page-shell section-space"}>
      <div className={modal ? "" : "panel mx-auto grid max-w-4xl overflow-hidden md:grid-cols-[0.9fr_1.1fr]"}>
        <div className={modal ? "hidden" : "relative hidden flex-col justify-between bg-brand-blue p-10 text-inverse md:flex"}>
          <div>
            <span className="inline-flex h-12 items-center justify-center rounded-xl bg-logo px-3">
              <img
                src="/imgs/brand/dos-logo.png"
                alt="Digital Office System (DOS)"
                width="361"
                height="135"
                className="h-9 w-auto object-contain"
              />
            </span>
            <p className="mt-12 text-xs font-semibold tracking-widest text-dark-muted uppercase">
              Digital Office System
            </p>
            <h2 className="mt-5 text-4xl leading-tight font-bold tracking-tight text-inverse">Your next<br />possibility<br />starts here.</h2>
            <p className="mt-5 text-sm leading-7 text-dark-muted">The right technology for your work, your ideas, and everything in between.</p>
          </div>
          <Link
            to="/#products"
            className="mt-12 inline-flex min-h-11 items-center gap-3 text-sm font-medium text-dark-muted hover:text-inverse"
          >Explore the collection<ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className={modal ? "" : "p-6 sm:p-10"}>
          <p className="eyebrow mb-3">
            {register ? "Make yourself at home" : "Good to see you"}
          </p>
          {modal ? (
            <h2 id="purchase-auth-title" className="text-2xl font-bold tracking-tight">
              {register ? "Create your DOS account" : "Sign in to continue"}
            </h2>
          ) : (
            <h1 className="text-3xl font-bold tracking-tight">
              {register ? "Create an account." : "Welcome back."}
            </h1>
          )}
          <p className="mt-3 text-sm leading-6 text-muted">
            {register
              ? "A simpler start to your next upgrade."
              : "Sign in to your Digital Office System account."}
          </p>
          {!modal && state?.returnTo && returnTo !== "/myaccount" && (
            <p className="mt-4 rounded-lg border border-notice-line bg-notice p-3 text-sm leading-6 text-notice-ink">
              {returnTo.startsWith("/checkout")
                ? "Sign in or create an account to continue to checkout."
                : "Sign in or create an account to continue shopping with your own cart."}
            </p>
          )}
          <form
            onSubmit={handleSubmit}
            onChange={clearError}
            noValidate
            aria-busy={pending}
            className="mt-6 space-y-5"
          >
            {register && (
              <FormField
                id="fullName"
                label="Full name"
                autoComplete="name"
                required
                disabled={pending}
                maxLength={100}
                autoFocus={modal}
                error={errors.fullName}
              />
            )}
            <FormField
              id="email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              maxLength={254}
              autoFocus={modal && !register}
              disabled={pending}
              error={errors.email}
            />
            <div>
              <label htmlFor="password" className="field-label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={register ? "new-password" : "current-password"}
                  required
                  minLength={register ? 8 : 1}
                  maxLength={128}
                  disabled={pending}
                  className="field pr-14"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? "password-error"
                      : register
                        ? "password-hint"
                        : undefined
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="icon-button absolute top-0.5 right-1"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p id="password-error" className="mt-2 text-xs text-error">
                  {errors.password}
                </p>
              ) : (
                register && (
                  <p id="password-hint" className="mt-2 text-xs text-muted">Use at least 8 characters.</p>
                )
              )}
            </div>
            {register && (
              <FormField
                id="confirmPassword"
                label="Confirm password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                maxLength={128}
                disabled={pending}
                error={errors.confirmPassword}
              />
            )}
            {Object.keys(errors).length > 0 &&
              Object.values(errors).some(Boolean) && (
                <p role="alert" className="text-xs text-error">Please check the highlighted fields.</p>
              )}
            <button
              type="submit"
              disabled={pending}
              aria-busy={pending}
              className="btn-primary w-full disabled:cursor-wait disabled:opacity-70"
            >
              {pending && <Spinner size={18} />}
              <span aria-live="polite">
                {pending
                  ? register ? "Creating account…" : "Signing in…"
                  : register ? "Create account" : "Sign in"}
              </span>
              {!pending && <ArrowRight size={16} aria-hidden="true" />}
            </button>
            {(message || storageError) && (
              <p
                role="alert"
                className="rounded-lg border border-notice-line bg-notice p-3 text-sm leading-6 text-notice-ink"
              >
                {message || storageError}
              </p>
            )}
          </form>
          <p className="mt-6 text-center text-xs text-muted">
            {register ? "Already have an account?" : "New to Digital Office?"}{" "}
            {modal ? (
              <button
                type="button"
                onClick={onSwitchMode}
                disabled={pending}
                className="inline-flex min-h-11 items-center font-semibold text-secondary hover:text-secondary-hover disabled:opacity-70"
              >
                {register ? "Sign in" : "Create an account"}
              </button>
            ) : (
              <Link
                to={register ? "/signin" : "/signup"}
                state={{ returnTo }}
                className="inline-flex min-h-11 items-center font-semibold text-body hover:text-secondary-hover"
              >
                {register ? "Sign in" : "Create an account"}
              </Link>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
