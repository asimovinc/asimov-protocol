# @menlo/asimov-protocol (TypeScript)

Generated protobuf package ([protobuf-es](https://github.com/bufbuild/protobuf-es))
for the Asimov robot protocol. **Do not hand-edit** `src/v1/*_pb.ts` — produced
by `../scripts/generate.sh`; CI rejects drift. `src/index.ts` and
`src/v1/index.ts` are the curated public API and are hand-maintained.

```bash
pnpm add "menloresearch/asimov-protocol#v1.0.0&path:ts"
```

```ts
import { asimovIo, asimovIoCommon } from "@menlo/asimov-protocol/v1";

const command = new asimovIo.RobotCommand();
command.mode = asimovIoCommon.ControlMode.MOVE;
```

Peer dependency: `@bufbuild/protobuf` (same major as the pinned
`@bufbuild/protoc-gen-es` in devDependencies — bump together).
