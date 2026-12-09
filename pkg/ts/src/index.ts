/**
 * Asimov Protocol Buffers - TypeScript Package
 *
 * This package provides Protocol Buffer definitions for the Asimov robot communication protocol.
 *
 * Version v1 supports:
 * - asimov_common: Common types and enums
 * - asimov_state: Robot state messages
 * - asimov_command: Robot command messages
 * - edge: Edge-owned state, events, and command results
 * - asimov_diagnostics: Diagnostic messages
 * - edge_cloud: Cloud ↔ Edge communication
 *
 * @example
 * ```ts
 * import { asimovIo, asimovIoCommon } from '@menlo/asimov-protocol/v1';
 *
 * const command = new asimovIo.RobotCommand();
 * command.mode = asimovIoCommon.ControlMode.MOVE;
 * ```
 */

// Re-export v1 as the default
export * as v1 from './v1/index.js';

// The wire version every RobotCommand and RobotState carries (protocolVersion).
export { PROTOCOL_VERSION } from './_protocol_version.generated.js';

// The alert catalog: what an alert code means and how to show it.
export {
  ALERT_COUNT,
  AlertId,
  AlertSeverity,
  getAlertDefinition,
  partBits,
  partLabels,
  whyText,
} from './alerts.js';
export type {
  AlertDefinition,
  AlertIdValue,
  AlertSeverityValue,
} from './alerts.js';
