# Source this file. It sets a stable podman environment for this project.
# XDG_RUNTIME_DIR: crun keeps container state in $XDG_RUNTIME_DIR/crun. The default value on the box
# is a desktop-session dir that the box deletes when the session ends. Then every later
# "podman exec" in a running sandbox fails. So use a dir that belongs to this loop only.
_repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export XDG_RUNTIME_DIR=/tmp/xdg-runtime-kamery
mkdir -p "$XDG_RUNTIME_DIR" && chmod 700 "$XDG_RUNTIME_DIR"
# The loop checks out other commits in this work tree, so point podman at a copy outside it.
export CONTAINERS_STORAGE_CONF="$HOME/.config/containers/kamery/storage.conf"
install -D -m 644 "$_repo/.sandcastle/podman-storage.conf" "$CONTAINERS_STORAGE_CONF"
unset DBUS_SESSION_BUS_ADDRESS _repo
