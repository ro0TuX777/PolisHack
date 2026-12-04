// Auth0 post-login Action. No participant registration or elevated roles.
exports.onExecutePostLogin = async (event, api) => {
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
