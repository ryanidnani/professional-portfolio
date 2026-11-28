#!/bin/bash
# Install the launchd job that publishes new Google Scholar citation counts.
# The job runs once a day at local midnight. If the Mac is asleep, it runs
# when the Mac next wakes.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LABEL="com.ryanidnani.portfolio-citations"
APP="${HOME}/Library/Application Support/portfolio-citations"
PLIST="${HOME}/Library/LaunchAgents/${LABEL}.plist"
PYTHON="$(pyenv which python3 2>/dev/null || command -v python3)"
DOMAIN="gui/$(id -u)"

mkdir -p "$APP" "${HOME}/Library/LaunchAgents" "${HOME}/Library/Logs" "${HOME}/.cache"
cp "${ROOT}/scripts/publish_citations.sh" "${APP}/publish_citations.sh"
chmod +x "${APP}/publish_citations.sh"

cat >"$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/bash</string>
    <string>${APP}/publish_citations.sh</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key>
    <integer>0</integer>
    <key>Minute</key>
    <integer>0</integer>
  </dict>
  <key>RunAtLoad</key>
  <false/>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PYTHON</key>
    <string>${PYTHON}</string>
    <key>PATH</key>
    <string>/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>GIT_TERMINAL_PROMPT</key>
    <string>0</string>
  </dict>
</dict>
</plist>
EOF

launchctl bootout "${DOMAIN}/${LABEL}" 2>/dev/null || true
launchctl bootstrap "${DOMAIN}" "$PLIST"
launchctl enable "${DOMAIN}/${LABEL}"
echo "Installed ${LABEL}. It checks Google Scholar once a day at local midnight."
echo "Log: ${HOME}/Library/Logs/portfolio-citations.log"
