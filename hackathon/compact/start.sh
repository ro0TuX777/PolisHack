#!/bin/sh
set -eu
cleanup() {
  trap - TERM INT
  kill "$api_pid" "$static_pid" 2>/dev/null || true
  wait "$api_pid" "$static_pid" 2>/dev/null || true
}
(cd /static && PORT=8080 node --max-old-space-size=48 app.js) &
static_pid=$!
node --max-old-space-size=192 dist/index.js &
api_pid=$!
trap 'cleanup; exit 0' TERM INT
while kill -0 "$api_pid" 2>/dev/null && kill -0 "$static_pid" 2>/dev/null; do
  sleep 1
done
cleanup
exit 1
