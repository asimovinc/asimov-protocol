# Asimov Protocol Definitions

This directory contains the Protocol Buffer definitions for the Asimov robot communication protocol.

## Structure

```
protocols/asimov/
├── buf.yaml          # buf configuration (linting, breaking change detection)
├── v1/               # Current protocol version
│   ├── asimov_common.proto
│   ├── asimov_state.proto
│   ├── asimov_command.proto
│   ├── asimov_diagnostics.proto
│   ├── edge_cloud.proto
│   ├── edge_eol.proto
│   └── nanopb.proto
└── README.md         # This file
```

## Versioning

Protocol versions are organized by directory (`v1/`, `v2/`, etc.). This allows:

1. **Multiple active versions**: Support old firmware while rolling out new protocols
2. **Clear breaking changes**: New version = breaking changes
3. **Independent evolution**: v2 doesn't affect v1 consumers

### When to create a new version

Create a new version (`v2/`) when you need to make **breaking changes**:
- Removing or renaming fields/messages
- Changing field types (e.g., `int32` → `int64`)
- Changing field numbers
- Changing enum values

**Do NOT** create a new version for:
- Adding new fields (protobuf is backward compatible)
- Adding new messages
- Adding new enums

### Adding a new version

1. Copy `v1/` to `v2/`
2. Make your breaking changes in `v2/`
3. Update `buf.yaml` breaking rules to compare `v2` against `v1`
4. Generate code for both versions
5. Update consumers to use the new version

## Code Generation

Protocol buffers are automatically generated to:
- **Python**: `packages/py/asimov-protocol/`
- **TypeScript**: `packages/ts/asimov-protocol/`

### Prerequisites

Install [buf](https://buf.build/):

```bash
# macOS
brew install buf

# Linux/Go
go install github.com/bufbuild/buf/cmd/buf@latest
```

For TypeScript generation, also install npm dependencies:

```bash
npm install
```

### Regenerating

Run `make proto` from the repository root to regenerate all packages.

## Dependencies

The Asimov protocol uses [nanopb](https://github.com/nanopb/nanopb) for embedded firmware constraints. The `nanopb.proto` file defines nanopb-specific options like `max_count` and `max_size` used throughout the protocol definitions.

## Related

- **Python package**: `packages/py/asimov-protocol/`
- **TypeScript package**: `packages/ts/asimov-protocol/`
- **Firmware implementation**: (external repo)
- **Edge API library**: `libraries/asimov-api/`
