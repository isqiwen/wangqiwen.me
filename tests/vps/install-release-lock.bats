#!/usr/bin/env bats

setup() {
  TEST_ROOT="$(mktemp -d)"
  BIN_DIR="${TEST_ROOT}/bin"
  LOCK_FILE="${TEST_ROOT}/wangqiwen-me.deploy.lock"
  ARTIFACT="${TEST_ROOT}/release.tar.gz"
  REPO_ROOT="$(cd "${BATS_TEST_DIRNAME}/../.." && pwd)"
  LOCK_PID=""

  mkdir -p "${BIN_DIR}"
  : > "${ARTIFACT}"

  printf '%s\n' '#!/bin/bash' 'exec "$@"' > "${BIN_DIR}/sudo"
  printf '%s\n' '#!/bin/bash' 'exit 0' > "${BIN_DIR}/id"
  printf '%s\n' '#!/bin/bash' 'exit 0' > "${BIN_DIR}/install"
  chmod +x "${BIN_DIR}/sudo" "${BIN_DIR}/id" "${BIN_DIR}/install"
}

teardown() {
  if [[ -n "${LOCK_PID}" ]]; then
    kill "${LOCK_PID}" >/dev/null 2>&1 || true
    wait "${LOCK_PID}" >/dev/null 2>&1 || true
  fi
  rm -rf "${TEST_ROOT}"
}

@test "rejects a concurrent deployment while the deploy lock is held" {
  READY_FILE="${TEST_ROOT}/lock-ready"
  flock "${LOCK_FILE}" bash -c "touch '${READY_FILE}'; sleep 10" &
  LOCK_PID="$!"

  for _ in $(seq 1 50); do
    [[ -f "${READY_FILE}" ]] && break
    sleep 0.05
  done
  [ -f "${READY_FILE}" ]

  run env \
    PATH="${BIN_DIR}:${PATH}" \
    APP_NAME="wangqiwen-me" \
    SERVICE_USER="nextjs" \
    SERVICE_HOME="/srv/nextjs" \
    APP_DIR="/srv/nextjs/wangqiwen-me" \
    DEPLOY_LOCK_FILE="${LOCK_FILE}" \
    ARTIFACT_TARBALL="${ARTIFACT}" \
    /bin/bash "${REPO_ROOT}/scripts/vps/install-release.sh"

  [ "${status}" -ne 0 ]
  [[ "${output}" == *"already in progress"* ]]
}
