# @menlo/asimov-protocol (TypeScript)

Generated protobuf package ([protobuf-es](https://github.com/bufbuild/protobuf-es))
for the Asimov robot protocol. **Do not hand-edit anything under `gen/ts`** — produced by `scripts/generate.sh`
(repo root); CI rejects drift. The curated public API (`src/index.ts`,
`src/v1/index.ts`) is hand-maintained in `pkg/ts/` and copied in at generation.

```bash
pnpm add "menloresearch/asimov-protocol#v1.0.0&path:gen/ts"
```

pnpm ≥10 blocks dependency build scripts by default; this package builds its
`dist/` via `prepare` on install, so whitelist it once in your
`pnpm-workspace.yaml`:

```yaml
onlyBuiltDependencies:
  - "@menlo/asimov-protocol"
```

```ts
import { asimovIo, asimovIoCommon } from "@menlo/asimov-protocol/v1";

const command = new asimovIo.RobotCommand();
command.mode = asimovIoCommon.ControlMode.MOVE;
```

```ts
import {
  AlertId,
  type AlertIdValue,
  getAlertDefinition,
} from "@menlo/asimov-protocol";

console.assert(AlertId.BMS_LOW_SOC === 27);

const alert = robotState.activeAlerts[0];
console.log(alert.severity, getAlertDefinition(alert.id as AlertIdValue));
```

The sticky safety word is a separate, critical-only contract:

```ts
import { getErrorReport } from "@menlo/asimov-protocol";

const report = getErrorReport(robotState.errorFlags);
report.faults.forEach(({ alertId, description }) => {
  console.log(alertId, description);
});
```

`SafetyFault.alertId` is `null` only when an unexpected or future
`errorFlags` bit has no critical alert mapping. Warning and info alerts are
reported through `activeAlerts`, not through the sticky safety word.

Peer dependency: `@bufbuild/protobuf` (same major as the pinned
`@bufbuild/protoc-gen-es` in devDependencies — bump together).

Note: generated with `import_extension=none` (extensionless relative imports,
byte-compatible with the package mono vendors) — resolved by bundlers/tsx as
all current consumers do. Plain `node` ESM cannot import the built output
directly; switching to `import_extension=js` is a coordinated change with
mono's copy if that's ever needed.
