# Install, upgrade, and remove

Follow the [README](../README.md#install). Set `HTMLVIEW_PREFIX` to an absolute
user-owned directory before running the installer to change the default
`$HOME/.local`. Put its bin directory first on PATH. If an older installation
occupies that destination, choose another prefix. Run `command -v htmlview`
and check the full path from your normal terminal if the launcher cannot see it.

Annotation commands and the review runtime are implemented, including
bounded entry and linked-resource refresh.

## Install the Agent Skill

The archive includes the portable, manually invoked `htmlview` Agent Skill
but does not edit any agent configuration. After a global CLI installation,
inspect and install the version-matched skill with the Agent Skills installer:

```sh
skill_source="$(dirname "$(readlink "$(command -v htmlview)")")/app/skills"
npx skills add "$skill_source" --list
```

For project scope, run this command from the intended project root:

```sh
npx skills add "$skill_source" --skill htmlview --copy
```

For user scope, add the explicit global flag:

```sh
npx skills add "$skill_source" --skill htmlview --copy --global
```

Choose only the intended scope; the installer may prompt for the target agent.
The installed skill delegates command syntax to the installed CLI's live help
and adds the serving-grant, browser-handoff, durable-feedback, and cleanup
process that spans commands. Invoke it with `$htmlview` in Codex or `/htmlview`
in Claude Code. The skill sets both clients to manual invocation. Earlier
archives may have only the Codex setting.

## Review an installed page

This shell example uses Node on PATH for JSON extraction only.

Create the raw session first, then attach its separate review surface:

```sh
served="$(htmlview serve ./report.html --json)"
session="$(printf '%s' "$served" | node -e 'const v=JSON.parse(require("fs").readFileSync(0,"utf8")); process.stdout.write(v.session.id)')"
reviewed="$(htmlview review "$session" --json)"
review_url="$(printf '%s' "$reviewed" | node -e 'const v=JSON.parse(require("fs").readFileSync(0,"utf8")); process.stdout.write(v.review.url)')"
review_id="$(printf '%s' "$reviewed" | node -e 'const v=JSON.parse(require("fs").readFileSync(0,"utf8")); process.stdout.write(v.review.id)')"
printf 'Open this URL in an external browser: %s\n' "$review_url"
htmlview feedback --wait --json "$review_id"
```

Use **Send selected** in the review to keep iterating. Editing the original
entry automatically refreshes the instrumented review iframe. Linked resources
are tracked only when an authorized response is admitted within the observer's
size and count bounds and completes successfully; confirmed changes also
refresh the iframe. Other resources require a manual or entry-driven reload.
The raw URL remains byte-faithful and passive.
A later feedback wait acknowledges the prior
batch by passing its returned cursor with `--after <cursor>`. See
[Browser-controller interoperability](INTEROPERABILITY.md#human-review-workflow-010-target)
for the complete cursor loop and cleanup commands.

## Upgrade

Download the desired installer as in the README. Stop live sessions before replacing the package so the detached supervisor and
CLI use the same release:

```sh
htmlview stop --all
sh htmlview-install.sh
htmlview --version
```

After an upgrade, recompute the skill source and refresh only the scope that was
installed originally. Run the project command from the intended project root:

```sh
skill_source="$(dirname "$(readlink "$(command -v htmlview)")")/app/skills"
npx skills add "$skill_source" --skill htmlview --copy
```

For an existing user-scoped installation, refresh with the global flag instead:

```sh
skill_source="$(dirname "$(readlink "$(command -v htmlview)")")/app/skills"
npx skills add "$skill_source" --skill htmlview --copy --global
```

`stop --all` waits for the old supervisor and all raw/review content listeners
to close. It preserves annotation drafts and unacknowledged feedback. An
upgrade does not read or modify served projects; the next command validates
private state and creates a fresh version-compatible control socket.

There is intentionally no cross-protocol compatibility layer. If an upgrade was
installed without stopping a supervisor and the new CLI reports
`supervisor.protocol_mismatch`, reinstall the exact prior htmlview release, run
its `htmlview stop --all`, and then install the desired release again. When only
the package version differs and the control protocol still matches, the new
CLI can perform `stop --all` directly.

## Remove

Stop sessions and the supervisor, then uninstall the package:

```sh
htmlview stop --all
prefix=$(cd "${HTMLVIEW_PREFIX:-$HOME/.local}" && pwd)
case "$(readlink "$prefix/bin/htmlview")" in
  "$prefix"/lib/htmlview/release.*/htmlview) unlink "$prefix/bin/htmlview" ;;
  *) echo "Check the original installation prefix" >&2 ;;
esac
```

Inspect and remove obsolete release directories under `$HTMLVIEW_PREFIX/lib/htmlview` (default `~/.local/lib/htmlview`) after shutdown.

A copied Agent Skill is managed separately. Remove it through the same agent
and project or user scope in the Agent Skills installer when it is no longer
needed; uninstalling the CLI package does not remove it.

The htmlview CLI itself created no project files. A project-scoped Agent Skill
is the installer-managed exception described above. To remove all private
htmlview state—including
pending annotation drafts/feedback, retry tombstones, ownership records, and
bounded diagnostic logs—delete the applicable path only after the supervisor
exits:

- macOS: `~/Library/Application Support/htmlview`
- Linux: `${XDG_STATE_HOME}/htmlview` when `XDG_STATE_HOME` is absolute,
  otherwise `~/.local/state/htmlview`

The directory is outside served repositories and uses user-only permissions.
Never remove it while an `htmlview` supervisor is active. Removing it is an
explicit destructive discard of any retained feedback; prefer
`htmlview review delete` when only one review should be removed.

Rare operating-system PID reuse after a crash can conservatively preserve a
stale lock. If commands keep reporting `supervisor.unavailable`, inspect
`supervisor.lock/owner.json` beneath the platform state directory. Only after
confirming its PID belongs to an unrelated process and no htmlview supervisor
is active, remove the `supervisor.lock` directory and retry. Leave the rest of
the state directory intact; the next supervisor recovers an inactive control
socket, while annotation records and diagnostic logs remain available.
