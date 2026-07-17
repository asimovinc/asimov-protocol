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

Note: generated with `import_extension=none` (extensionless relative imports,
byte-compatible with the package mono vendors) — resolved by bundlers/tsx as
all current consumers do. Plain `node` ESM cannot import the built output
directly; switching to `import_extension=js` is a coordinated change with
mono's copy if that's ever needed.
