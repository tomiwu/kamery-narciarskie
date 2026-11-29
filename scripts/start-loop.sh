#!/usr/bin/env bash
# Start the Sandcastle loop of kamery-narciarskie one time. Safe to call many times at the same moment.
# Fixed paths (the loop-health routine reads them):
#   pid    /tmp/kamery-narciarskie-loop.pid
#   status /tmp/kamery-narciarskie-loop.status.json (lastOutputAt)
#   log    /workspace/kamery-narciarskie-loop.log (appended)
set -euo pipefail
NAME=kamery-narciarskie
DIR="$(cd "$(dirname "$0")/.." && pwd)"
exec 9>"/tmp/${NAME}-loop.lock"
flock -n 9 || { echo "locked: another start is in progress"; exit 0; }
PIDFILE="/tmp/${NAME}-loop.pid"
if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
  echo "running: pid $(cat "$PIDFILE")"; exit 0
fi
if pgrep -f "${DIR}/.sandcastle/node_modules/.bin/tsx .sandcastle/main.mts" >/dev/null; then
  echo "running: a loop process exists without a pid file"; exit 0
fi
cd "$DIR"
# shellcheck disable=SC1091
source scripts/podman-env.sh
command -v podman >/dev/null || { echo "podman is missing" >&2; exit 1; }
podman image exists localhost/sandcastle:kamery-narciarskie || { echo "image is missing. Run scripts/build-image.sh" >&2; exit 1; }
# The box GH_TOKEN can be invalid or read-only. Drop it, then load the project file (PAT, Claude token).
unset GH_TOKEN
[ -f .sandcastle/.env ] || { echo ".sandcastle/.env is missing" >&2; exit 1; }
set -a
# shellcheck disable=SC1091
source .sandcastle/.env
set +a
# Webhook values live outside .sandcastle/.env, because Sandcastle copies every key of
# .sandcastle/.env into the agent container. The host process reads them from here.
WEBHOOK_ENV="${WEBHOOK_ENV:-/workspace/kamery-narciarskie-secrets/loop-webhook.env}"
if [ -f "$WEBHOOK_ENV" ]; then
  set -a
  # shellcheck disable=SC1090
  source "$WEBHOOK_ENV"
  set +a
else
  echo "warning: $WEBHOOK_ENV is missing. Loop events are not sent." >&2
fi
[ -n "${GH_TOKEN:-}" ] || { echo "GH_TOKEN is missing in .sandcastle/.env" >&2; exit 1; }
[ -n "${CLAUDE_CODE_OAUTH_TOKEN:-}" ] || { echo "CLAUDE_CODE_OAUTH_TOKEN is missing in .sandcastle/.env" >&2; exit 1; }
export PROJECT="${PROJECT:-kamery-narciarskie}"
export STATUS_FILE="/tmp/${NAME}-loop.status.json"
export AUTO_MERGE=0
[ -x .sandcastle/node_modules/.bin/tsx ] || (cd .sandcastle && npm ci --no-audit --no-fund)
LOG="/workspace/${NAME}-loop.log"
echo "=== start $(date -Is) ===" >>"$LOG"
setsid nohup bash -c "cd '$DIR' && exec '$DIR/.sandcastle/node_modules/.bin/tsx' .sandcastle/main.mts" >>"$LOG" 2>&1 9>&- &
echo $! >"$PIDFILE"
sleep 5
echo "started: pid $(cat "$PIDFILE") log $LOG"
