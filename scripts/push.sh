#!/bin/bash
set -Eeuo pipefail

COZE_WORKSPACE_PATH="${COZE_WORKSPACE_PATH:-$(pwd)}"

cd "${COZE_WORKSPACE_PATH}"

if [[ -t 1 ]]; then
  C_RESET=$'\033[0m'
  C_BOLD=$'\033[1m'
  C_GREEN=$'\033[32m'
  C_YELLOW=$'\033[33m'
  C_RED=$'\033[31m'
  C_BLUE=$'\033[36m'
else
  C_RESET=""; C_BOLD=""; C_GREEN=""; C_YELLOW=""; C_RED=""; C_BLUE=""
fi

info()  { echo "${C_BLUE}${C_BOLD}==>${C_RESET} $*"; }
ok()    { echo "${C_GREEN}${C_BOLD}✓${C_RESET} $*"; }
warn()  { echo "${C_YELLOW}${C_BOLD}!${C_RESET} $*"; }
fail()  { echo "${C_RED}${C_BOLD}✗${C_RESET} $*" >&2; }

on_error() {
  fail "脚本执行失败，已中止（未推送）。"
}
trap on_error ERR

skip_checks="false"
message_parts=()
for arg in "$@"; do
  case "${arg}" in
    --skip|--no-check)
      skip_checks="true"
      ;;
    *)
      message_parts+=("${arg}")
      ;;
  esac
done

commit_message="${message_parts[*]:-}"
if [[ -z "${commit_message}" ]]; then
  commit_message="update: $(date '+%Y-%m-%d %H:%M:%S')"
fi

if [[ -z "$(git status --porcelain)" ]]; then
  warn "没有任何改动，工作区是干净的，无需提交。"
  exit 0
fi

if [[ "${skip_checks}" == "true" ]]; then
  warn "已跳过代码检查（--skip）。"
elif [[ ! -d node_modules ]]; then
  warn "检测到依赖未安装（缺少 node_modules），已跳过代码检查。"
  warn "如需启用检查，请先运行：${C_BOLD}pnpm install${C_RESET}"
else
  info "运行类型检查 (pnpm ts-check)..."
  pnpm ts-check
  ok "类型检查通过。"

  info "运行 Lint 检查 (pnpm lint)..."
  if pnpm lint; then
    ok "Lint 检查通过。"
  else
    warn "Lint 存在问题（仅警告，不阻断推送）。建议尽快修复。"
  fi
fi

info "暂存全部改动..."
git add -A

info "提交：${C_BOLD}${commit_message}${C_RESET}"
git commit -m "${commit_message}"

info "推送到远程..."
git push

ok "推送成功！代码已同步到 GitHub。"
