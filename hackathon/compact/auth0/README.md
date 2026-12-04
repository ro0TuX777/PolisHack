# Auth0 Free preparation

Status: CLI installed; browser device authorization failed: User is not authorized. No tenant, client,
API, Action or administrator account has been created by this agent yet.
Use an owner-controlled Free tenant. Do not enable paid features or trials as a
deployment dependency. Participants remain anonymous; OIDC is for administrators.

After owner browser authorization and confirmation of the final managed HTTPS
origin, create a dedicated SPA application named `Polis Hackathon Admin`, using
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

Deploy `post-login.cjs` as a post-login Action and add it to the login flow after
preserving any existing bindings. It adds the namespaced verified-email and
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
