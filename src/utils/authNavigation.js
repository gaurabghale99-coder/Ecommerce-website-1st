// Only return to shopping/account routes inside this app after authentication.
export function authDestination(returnTo) {
  return typeof returnTo === "string" &&
    /^\/(?:cart|checkout|myaccount|product\/\d+)?(?:[?#][^\\]*)?$/.test(returnTo)
    ? returnTo
    : "/myaccount";
}
