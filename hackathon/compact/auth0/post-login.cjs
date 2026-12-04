// Auth0 post-login Action. No participant registration or elevated roles.
exports.onExecutePostLogin = async (event, api) => {
  // The login flow is tenant-wide; emit Polis claims only for its API.
  if (event.resource_server?.identifier !== 'https://polis-hackathon/api') return;
  const namespace = 'https://pol.is/';
  const claims = {
    email: event.user.email,
    name: event.user.name || event.user.nickname || event.user.email,
    email_verified: event.user.email_verified === true,
    user_id: event.user.user_id,
    connection_strategy: event.connection.strategy,
  };
  for (const [name, value] of Object.entries(claims)) {
    if (value !== undefined) api.accessToken.setCustomClaim(namespace + name, value);
  }
};
