/**
 * Asimov Protocol v1
 *
 * This module re-exports all generated protocol definitions.
 *
 * The protocol is organized by proto package namespace:
 * - asimovIo: Messages from asimov.io package (robot protocol)
 * - menloEdge: Messages from menlo.edge package (edge EOL/cloud protocol)
 */

// asimov.io package - robot control protocol
export * as asimovIo from './asimov_command_pb.js';
export * as asimovIoCommon from './asimov_common_pb.js';
export * as asimovIoDiagnostics from './asimov_diagnostics_pb.js';
export * as asimovIoState from './asimov_state_pb.js';
export * as asimovIoEdge from './edge_pb.js';

// menlo.edge package - edge EOL and cloud protocol
export * as menloEdgeCloud from './edge_cloud_pb.js';
export * as menloEdgeEol from './edge_eol_pb.js';

// nanopb package - embedded firmware options
export * as nanopb from './nanopb_pb.js';

// Re-export commonly used types at top level for convenience
export type {
  // Common types (asimov.io)
  ControlMode,
  CommandControl,
  EolAction,
} from './asimov_common_pb.js';

export type {
  RobotState,
  EolMotorStatus,
} from './asimov_state_pb.js';

export type {
  RobotCommand,
  VelocityCommand,
  EolCommand,
} from './asimov_command_pb.js';

export type {
  EdgeMessage,
  EdgeState,
  EdgeEvent,
  EdgeControlIntent,
  EdgeControllerSyncState,
  EdgeControllerSyncReason,
  EdgeEventType,
  EdgeRobotCommandResult,
  EdgeRobotCommandResultCode,
  FirmwareObservation,
} from './edge_pb.js';

export type {
  Alert,
  ThreadMetrics,
  OnnxMetrics,
  CanMetrics,
} from './asimov_diagnostics_pb.js';

export type {
  CloudCommand,
  EdgeTelemetry,
  Subsystem,
} from './edge_cloud_pb.js';
