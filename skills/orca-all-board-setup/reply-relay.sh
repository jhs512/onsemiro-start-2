#!/usr/bin/env bash
set -euo pipefail

if ! command -v node >/dev/null 2>&1; then
  printf '%s\n' '답변 전달에는 Node.js가 필요합니다.' >&2
  exit 2
fi

script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
case $(uname -s) in
  MINGW*|MSYS*) export ORCA_RELAY_BASH=$(cygpath -am "$BASH") ;;
  *) export ORCA_RELAY_BASH=$BASH ;;
esac
exec node "$script_dir/reply-relay.cjs" "$@"
