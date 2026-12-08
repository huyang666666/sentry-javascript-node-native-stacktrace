# MindBuddy build

Branch `mindbuddy/<version>` is upstream tag `<version>` with no source changes.
It adds `.github/workflows/mindbuddy-electron.yml` and `mindbuddy/smoke.cjs`,
and removes the upstream workflows so only this one runs.

The workflow compiles `stack-trace.node` against the Electron headers MindBuddy
ships (default 39.8.10) for darwin-arm64, darwin-x64 and win32-x64, loads each
binary in Electron-as-Node to check a worker can read a blocked main thread's
stack, and uploads `stack-trace-<platform>-<arch>-electron<major>.node` with a
`.sha256`. MindBuddy keeps those files in
`apps/electron/vendor-src/node-native-stacktrace/`.

New Electron major: run the workflow by hand with the new version.
New upstream version: branch from its tag, cherry-pick the MindBuddy commit.
