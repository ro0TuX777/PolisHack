# Auth0 Free preparation

Status: owner browser authorization succeeded. Dedicated SPA `Polis Hackathon Admin`,
RS256 `Polis Hackathon API` and Node 22 `Polis Hackathon Claims` Action are created
in `dev-384d8r1a5dka61ng.us.auth0.com`. The Action is deployed and bound to
post-login. Existing Default App and login connections were retained. No billing
plan or paid feature was changed. Public identifiers are in hosted.json; it
contains no tokens, passwords, signing keys or client secrets.

Use an owner-controlled Free tenant. Do not enable paid features or trials as a
deployment dependency. Participants remain anonymous; OIDC is for administrators.

Configured future managed HTTPS origin: `https://http--polis-web--yxmzvxbl74fy.code.run`.
The web service is now public and running; /signin reaches Auth0. The dedicated SPA application is named `Polis Hackathon Admin`, using
authorization code with PKCE and token endpoint authentication method `none`.
Set the exact HTTPS origin as its callback and allowed web origin, and
`<origin>/home2` as its logout URL. Do not use wildcards. The native admin client
returns to `window.location.origin`, not a separate `/callback` path.

Create an RS256 custom API with identifier `https://polis-hackathon/api`, no
offline access, and use that identifier as AUTH_AUDIENCE. Set AUTH_ISSUER to the
tenant HTTPS issuer including its trailing slash, AUTH_CLIENT_ID to the SPA's
public client ID, and AUTH_NAMESPACE to `https://pol.is/`. The public SPA has no
client secret to inject. Values are build-time inputs for the static clients as
well as runtime inputs for the API.

`post-login.cjs` is deployed and bound to the login flow. The binding list was
empty before configuration; no bindings were removed. The Action is scoped to
the Polis API audience and leaves other applications' access tokens unchanged. It adds the namespaced verified-email and
profile claims consumed by the native API; it grants no moderation privileges.
Leave OPS_ENABLED=false. This Action deliberately does not set simulator,
Delphi, account-merge, hosted-domain or administrator-role claims.

Use a verified-email administrator account. Conversation ownership and native
moderator membership control moderation and CSV exports. Verify actual hosted
login, logout, owner exports and non-owner denial before public launch. The
local simulator remains local and is never included in the hosted inventory.

CLI: `auth0 login` opens an owner device authorization; do not copy management
tokens, passwords or client secrets into chat or repository files. No Auth0
cloud changes should be claimed from preparation alone.

Sources: [Application settings](https://auth0.com/docs/get-started/applications/application-settings),
[post-login API](https://auth0.com/docs/actions/reference/post-login/post-login-api-object),
[Auth0 CLI](https://github.com/auth0/auth0-cli), [Free plan](https://auth0.com/pricing).

## Verified and remaining checks

- Management API read-back verified the SPA type, authorization-code-only grant,
  exact callback/logout origins, public token endpoint authentication, RS256
  API, disabled offline access, and deployed login binding.
- Auth0 server Action tests passed for verified email, unverified email and an
  unrelated API audience. Test payloads are synthetic; no user accounts or
  consultation votes were created by these checks.
- A cookie-preserving HTTP authorization request with PKCE reached `/u/login`
  with HTTP 200 and a username input. The early direct Chrome probe timed out; the later public Polis-to-Auth0 browser
  redirect test passed. Full owner credential login/token exchange is not claimed. Initial HTTP probes omitted cookies and were
  corrected to maintain the Auth0 login session. The first Action-test probes
  omitted Auth0's `event_shape: version`; corrected requests passed.
- Northflank polis-web now has the public Auth0 runtime/build inputs. Existing
  maps were backed up privately and preserved. It was subsequently activated at one instance with public web HTTPS; CI remains
  disabled. See ../evidence/cloud-inventory.json.
- Hosted callback/token validation, real verified-email owner login/logout,
  moderation and permission checks still require the built hosted application.

Evidence: ../evidence/auth0-configuration.json and
../evidence/auth0-login-preflight.json. These checks do not verify the tenant's
billing entitlement or claim complete hosted end-to-end authentication.
