#!/bin/sh
set -eu
: "${DATABASE_APP_USER:?Native application database user is required}"
polis-migrate deploy --dir /migrations
psql --no-psqlrc --set=ON_ERROR_STOP=1 --set=app_user="$DATABASE_APP_USER" --file=/app-grants.sql
polis-migrate check --dir /migrations
