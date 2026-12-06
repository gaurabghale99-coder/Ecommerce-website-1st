# Account creation and login

This project uses React and Vite. Its account feature runs in the browser with React Context and localStorage; it has no authentication backend.

## Run and demonstrate

1. Run `npm install` if dependencies are missing, then `npm run dev`.
2. Open the exact localhost address printed by Vite. Use this same address and port for later demonstrations.
3. Choose **Create account** and enter a name, an email, and matching passwords of 8–128 characters.
4. Registration saves the account, signs you in, and opens **My account** with your saved name and email.
5. Refresh: the account page and signed-in state remain available.
6. Choose **Sign out**, then refresh: you remain signed out, but the registered account still exists.
7. Sign in with the saved email and password. Email matching ignores capitalization and surrounding spaces; passwords are case-sensitive and spaces are preserved.
8. Try a duplicate email, an incorrect password, or mismatched passwords to demonstrate validation.

The navigation supports account actions on desktop, iPhone SE, and iPad mini layouts. Signing out also updates other open tabs for the same site. Guests visiting `/myaccount`, `/checkout`, or `/order-success` are redirected to `/signin`. A guest can browse the catalog. Clicking Add to cart or Buy now opens a DOS-themed popup with the existing email/password login and an option to create an account. After successful authentication, the selected product and quantity are added once; Buy now continues to checkout. Closing the popup cancels the pending purchase. Proceed to checkout remains disabled for guests.

Product and cart pages show sign-in and registration links. After authentication, the user returns to the product, cart, or checkout page they came from. Switching between registration and login preserves this destination. Only recognized internal shopping and account routes are accepted as return destinations; other values fall back to `/myaccount`. Opening login or registration normally while already signed in opens My Account.

Each account has a separate cart in React state. Signing out hides it immediately. Signing back into the same account during the current app session restores that cart; another account starts with its own cart. Cart items currently reset on page refresh. Checkout prefills the current account's name and email. Order request previews and delivery details are associated with the account that prepared them.

## How the code fits together

| File | Responsibility |
| --- | --- |
| `src/utils/authStorage.js` | Validate account data, hash/check passwords, and read/write saved accounts and the session. |
| `src/context/AuthContext.jsx` | Provide the current user and registration, login, and logout actions to React components. Restore the session and synchronize storage changes from other tabs. |
| `src/assets/components/AuthForm.jsx` | Collect input, show validation and storage errors, and prevent duplicate submissions while processing. |
| `src/assets/components/RequireAuth.jsx` | Redirect guests away from account, checkout, and order request pages, preserving a safe return destination. |
| `src/assets/components/SignInPrompt.jsx` | Explain account requirements on the cart and link to sign-in or registration. |
| `src/assets/components/PurchaseAuthProvider.jsx` | Open the shopping login popup, preserve the selected product and quantity, and complete the action after authentication. |
| `src/utils/authNavigation.js` | Validate the internal destination used after login or registration. |
| `src/context/CartContext.jsx` | Allow cart changes only for signed-in users and keep each account's cart separate in memory. |
| `src/pages/MyAccount.jsx` | Display the signed-in user's profile and sign-out action. |
| `src/assets/components/Navbar.jsx` | Show account actions appropriate to the current login state. |

The browser stores one JSON record under `dos.auth.v1`. It contains a schema version, a list of registered accounts, and the current session's user ID. Each account contains its ID, name, normalized email, creation date, and password verification data. React components receive a public profile without password verification data.

Passwords use Web Crypto PBKDF2 with SHA-256, 600,000 iterations, a randomly generated 16-byte salt per account, and a 32-byte derived hash. Readable passwords and confirmation passwords are never written to storage. Registration and login need HTTPS or localhost for Web Crypto support.

Malformed saved account data is preserved instead of silently overwritten. If browser storage is blocked or full, the form reports the failure and does not claim that registration or login succeeded. If signing out cannot be saved, the current user remains visible with an error so the application does not claim that the saved session was cleared.

## What to explain in the viva

“React Context shares the current user across components. localStorage persists registered accounts and the session between refreshes. On startup, the provider reads storage and restores the public profile. Registration validates and saves a new account, login checks its password hash, and logout clears the session while retaining the account.”

This is a frontend authentication demonstration. Browser storage can be edited by the browser's user, so neither password hashing nor route guards provide server-enforced authorization. A deployed store needs backend authentication, server-side validation, and secure sessions before handling real customer accounts.

Accounts belong to the same browser profile and origin (protocol, hostname, and port). They do not synchronize across devices or browsers. Clearing site data removes them, and private browsing does not retain them after the private session ends. This implementation does not automatically write accounts into a repository file.

Cart persistence, order history, profile editing, password recovery, and email verification are separate future work. The WhatsApp order request flow is available after signing in.

## Checks

Run `npm run test:auth`, `npm run lint`, and `npm run build`. The authentication tests cover persisted profiles and sessions, account retention after logout, credential errors, duplicate emails, validation, multiple accounts, salted passwords, overlapping registrations, and storage failures.

References: [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage), [MDN Web Crypto deriveBits](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveBits).
