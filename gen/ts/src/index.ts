/**
 * Asimov Protocol Buffers - TypeScript Package
 *
 * This package provides Protocol Buffer definitions for the Asimov robot communication protocol.
 *
 * This package exposes:
 * - asimov_common: Common types and enums
 * - asimov_state: Robot state messages
 * - asimov_command: Robot command messages
 * - edge: Edge-owned state, events, and command results
 * - asimov_diagnostics: Diagnostic messages
 * - edge_cloud: Cloud ↔ Edge communication
 *
 * @example
 * ```ts
 * import { asimovIo, asimovIoCommon } from '@menlo/asimov-protocol';
 *
 * const command = new asimovIo.RobotCommand();
 * command.mode = asimovIoCommon.ControlMode.MOVE;
 * ```
 */

export * as asimovIo from './asimov_command_pb.js';
export * as asimovIoCommon from './asimov_common_pb.js';
export * as asimovIoDiagnostics from './asimov_diagnostics_pb.js';
export * as asimovIoState from './asimov_state_pb.js';
export * as asimovIoEdge from './edge_pb.js';
export * as menloEdgeCloud from './edge_cloud_pb.js';
export * as menloEdgeEol from './edge_eol_pb.js';
export * as nanopb from './nanopb_pb.js';

export type { ControlMode, CommandControl, EolAction } from './asimov_common_pb.js';
export type { RobotState, EolMotorStatus } from './asimov_state_pb.js';
export type { RobotCommand, VelocityCommand, DirectJointControl, EolCommand } from './asimov_command_pb.js';
export type {
  EdgeMessage,
  EdgeState,
  EdgeEvent,
  EdgeEventType,
  EdgeRobotCommandResult,
  EdgeRobotCommandResultCode,
} from './edge_pb.js';
export type { Alert, ThreadMetrics, OnnxMetrics, CanMetrics } from './asimov_diagnostics_pb.js';
export type { CloudCommand, EdgeTelemetry, Subsystem } from './edge_cloud_pb.js';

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
