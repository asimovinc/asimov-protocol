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

An alert on the wire (`RobotState.alerts`, `RobotState.stop.causes`) carries
numbers only. The catalog gives them their meaning:

```ts
import {
  AlertId,
  getAlertDefinition,
  partLabels,
  whyText,
} from "@menlo/asimov-protocol";

console.assert(AlertId.BMS_LOW_SOC === 4101);

for (const alert of robotState.alerts) {
  const definition = getAlertDefinition(alert.code);
  if (definition === undefined) {
    console.log(`Unknown alert ${alert.code}`);   // from a newer firmware: show it, do not drop it
    continue;
  }
  console.log(
    definition.title,                               // "A motor overheated."
    partLabels(definition, alert.parts, jointNames),  // ["L_Knee"]
    whyText(definition, alert.why),                 // "Its temperature is over the limit."
    alert.reading, definition.reading?.unit,        // 81.5 "°C"
    definition.check,                               // what the user can do
  );
}
```

`RobotState.stopped` says whether the robot is stopped, and `RobotState.stop`
says why: its `causes` are alerts as they were when they stopped the robot, and
`commanded` is true for an operator's stop command. Which alerts stop the robot
is the firmware's decision: read `alert.reaction`, never the severity.

Peer dependency: `@bufbuild/protobuf` (same major as the pinned
`@bufbuild/protoc-gen-es` in devDependencies — bump together).

Note: generated with `import_extension=none` (extensionless relative imports),
resolved by bundlers/tsx as all current consumers do. Plain `node` ESM cannot
import the built output directly; switching to `import_extension=js` would be a
change for every consumer.
