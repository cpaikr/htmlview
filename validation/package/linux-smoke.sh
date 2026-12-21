#!/usr/bin/env bash
set -euo pipefail
export HTMLVIEW_STATE_DIR=/tmp/state HTMLVIEW_IDLE_MS=1000
mkdir /tmp/fixture
echo '<p>test</p>' >/tmp/fixture/report.html
node /tests/installed-workflow.mjs /runtime/bin/htmlview /tmp/fixture
