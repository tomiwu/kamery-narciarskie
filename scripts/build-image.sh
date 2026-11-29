#!/usr/bin/env bash
# Build the loop image in the own podman store of this project.
# Checks free disk first. Never prunes or removes images of other projects.
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck disable=SC1091
source scripts/podman-env.sh
IMAGE=localhost/sandcastle:kamery-narciarskie
free_gb=$(df -BG --output=avail "$HOME/.local/share" | tail -1 | tr -dc '0-9')
[ "$free_gb" -ge 10 ] || { echo "only ${free_gb} GB free under $HOME/.local/share; need 10 GB" >&2; exit 1; }
pgrep -f "podman build" >/dev/null && { echo "another podman build runs; try later" >&2; exit 1; }
podman build -t "$IMAGE" \
  --build-arg AGENT_UID="$(id -u)" --build-arg AGENT_GID="$(id -g)" \
  -f .sandcastle/Containerfile .sandcastle
podman run --rm --entrypoint sh "$IMAGE" \
  -c 'touch /tmp/smoke && node -v && claude --version && agent --version && gh --version | head -1 && ls /ms-playwright'
