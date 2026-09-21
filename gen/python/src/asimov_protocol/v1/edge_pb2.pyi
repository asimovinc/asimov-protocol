from . import asimov_common_pb2 as _asimov_common_pb2
from . import asimov_state_pb2 as _asimov_state_pb2
from . import nanopb_pb2 as _nanopb_pb2
from google.protobuf.internal import enum_type_wrapper as _enum_type_wrapper
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class EdgeControlIntent(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    EDGE_CONTROL_INTENT_UNSPECIFIED: _ClassVar[EdgeControlIntent]
    EDGE_CONTROL_INTENT_VELOCITY: _ClassVar[EdgeControlIntent]
    EDGE_CONTROL_INTENT_TRAJECTORY: _ClassVar[EdgeControlIntent]

class EdgeControllerSyncState(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    EDGE_CONTROLLER_SYNC_STATE_UNSPECIFIED: _ClassVar[EdgeControllerSyncState]
    EDGE_CONTROLLER_SYNC_STATE_NO_ACTIVE_CONTROLLER: _ClassVar[EdgeControllerSyncState]
    EDGE_CONTROLLER_SYNC_STATE_WAITING_FOR_FIRMWARE_STATE: _ClassVar[EdgeControllerSyncState]
    EDGE_CONTROLLER_SYNC_STATE_WAITING_FOR_MATCHING_COMMAND: _ClassVar[EdgeControllerSyncState]
    EDGE_CONTROLLER_SYNC_STATE_SYNCHRONIZED: _ClassVar[EdgeControllerSyncState]

class EdgeControllerSyncReason(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    EDGE_CONTROLLER_SYNC_REASON_UNSPECIFIED: _ClassVar[EdgeControllerSyncReason]
    EDGE_CONTROLLER_SYNC_REASON_CONTROLLER_ACTIVATED: _ClassVar[EdgeControllerSyncReason]
    EDGE_CONTROLLER_SYNC_REASON_FIRMWARE_STATE_DIVERGED: _ClassVar[EdgeControllerSyncReason]

class EdgeEventType(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    EDGE_EVENT_UNSPECIFIED: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONTROLLER_CHANGE: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONTROLLER_SYNC_REQUIRED: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONTROLLER_SYNCHRONIZED: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONNECTOR_CONNECTED: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONNECTOR_DISCONNECTED: _ClassVar[EdgeEventType]
    EDGE_EVENT_FIRMWARE_STATE_DIVERGED: _ClassVar[EdgeEventType]
    EDGE_EVENT_COMMAND_DROPPED_DISCONNECTED: _ClassVar[EdgeEventType]
    EDGE_EVENT_COMMAND_DROPPED_NOT_ACTIVE: _ClassVar[EdgeEventType]
    EDGE_EVENT_COMMAND_DROPPED_CONTROLLER_UNSYNCHRONIZED: _ClassVar[EdgeEventType]
    EDGE_EVENT_COMMAND_DROPPED_FIRMWARE_STATE_UNKNOWN: _ClassVar[EdgeEventType]
    EDGE_EVENT_COMMAND_DROPPED_FIRMWARE_DAMPED: _ClassVar[EdgeEventType]
    EDGE_EVENT_COMMAND_DROPPED_INVALID_COMMAND: _ClassVar[EdgeEventType]
    EDGE_EVENT_STAND_SUPPRESSED: _ClassVar[EdgeEventType]
    EDGE_EVENT_SAFE_STOP: _ClassVar[EdgeEventType]
    EDGE_EVENT_TRAJECTORY_LOST: _ClassVar[EdgeEventType]
    EDGE_EVENT_OPERATOR_LOST: _ClassVar[EdgeEventType]
    EDGE_EVENT_SHUTDOWN: _ClassVar[EdgeEventType]

class EdgeRobotCommandResultCode(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    EDGE_ROBOT_COMMAND_RESULT_UNSPECIFIED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_EDGE_ACCEPTED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_CONTROLLER_SYNCHRONIZED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_DISCONNECTED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_NOT_ACTIVE: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_CONTROLLER_UNSYNCHRONIZED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_FIRMWARE_STATE_UNKNOWN: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_FIRMWARE_DAMPED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_INVALID_COMMAND: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_STAND_SUPPRESSED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_SHUTTING_DOWN: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_FIRMWARE_RECEIVED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_FIRMWARE_ACCEPTED: _ClassVar[EdgeRobotCommandResultCode]
EDGE_CONTROL_INTENT_UNSPECIFIED: EdgeControlIntent
EDGE_CONTROL_INTENT_VELOCITY: EdgeControlIntent
EDGE_CONTROL_INTENT_TRAJECTORY: EdgeControlIntent
EDGE_CONTROLLER_SYNC_STATE_UNSPECIFIED: EdgeControllerSyncState
EDGE_CONTROLLER_SYNC_STATE_NO_ACTIVE_CONTROLLER: EdgeControllerSyncState
EDGE_CONTROLLER_SYNC_STATE_WAITING_FOR_FIRMWARE_STATE: EdgeControllerSyncState
EDGE_CONTROLLER_SYNC_STATE_WAITING_FOR_MATCHING_COMMAND: EdgeControllerSyncState
EDGE_CONTROLLER_SYNC_STATE_SYNCHRONIZED: EdgeControllerSyncState
EDGE_CONTROLLER_SYNC_REASON_UNSPECIFIED: EdgeControllerSyncReason
EDGE_CONTROLLER_SYNC_REASON_CONTROLLER_ACTIVATED: EdgeControllerSyncReason
EDGE_CONTROLLER_SYNC_REASON_FIRMWARE_STATE_DIVERGED: EdgeControllerSyncReason
EDGE_EVENT_UNSPECIFIED: EdgeEventType
EDGE_EVENT_CONTROLLER_CHANGE: EdgeEventType
EDGE_EVENT_CONTROLLER_SYNC_REQUIRED: EdgeEventType
EDGE_EVENT_CONTROLLER_SYNCHRONIZED: EdgeEventType
EDGE_EVENT_CONNECTOR_CONNECTED: EdgeEventType
EDGE_EVENT_CONNECTOR_DISCONNECTED: EdgeEventType
EDGE_EVENT_FIRMWARE_STATE_DIVERGED: EdgeEventType
EDGE_EVENT_COMMAND_DROPPED_DISCONNECTED: EdgeEventType
EDGE_EVENT_COMMAND_DROPPED_NOT_ACTIVE: EdgeEventType
EDGE_EVENT_COMMAND_DROPPED_CONTROLLER_UNSYNCHRONIZED: EdgeEventType
EDGE_EVENT_COMMAND_DROPPED_FIRMWARE_STATE_UNKNOWN: EdgeEventType
EDGE_EVENT_COMMAND_DROPPED_FIRMWARE_DAMPED: EdgeEventType
EDGE_EVENT_COMMAND_DROPPED_INVALID_COMMAND: EdgeEventType
EDGE_EVENT_STAND_SUPPRESSED: EdgeEventType
EDGE_EVENT_SAFE_STOP: EdgeEventType
EDGE_EVENT_TRAJECTORY_LOST: EdgeEventType
EDGE_EVENT_OPERATOR_LOST: EdgeEventType
EDGE_EVENT_SHUTDOWN: EdgeEventType
EDGE_ROBOT_COMMAND_RESULT_UNSPECIFIED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_EDGE_ACCEPTED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_CONTROLLER_SYNCHRONIZED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_DISCONNECTED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_NOT_ACTIVE: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_CONTROLLER_UNSYNCHRONIZED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_FIRMWARE_STATE_UNKNOWN: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_FIRMWARE_DAMPED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_INVALID_COMMAND: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_STAND_SUPPRESSED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_SHUTTING_DOWN: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_FIRMWARE_RECEIVED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_FIRMWARE_ACCEPTED: EdgeRobotCommandResultCode

class EdgeMessage(_message.Message):
    __slots__ = ("state", "event", "command_result")
    STATE_FIELD_NUMBER: _ClassVar[int]
    EVENT_FIELD_NUMBER: _ClassVar[int]
    COMMAND_RESULT_FIELD_NUMBER: _ClassVar[int]
    state: EdgeState
    event: EdgeEvent
    command_result: EdgeRobotCommandResult
    def __init__(self, state: _Optional[_Union[EdgeState, _Mapping]] = ..., event: _Optional[_Union[EdgeEvent, _Mapping]] = ..., command_result: _Optional[_Union[EdgeRobotCommandResult, _Mapping]] = ...) -> None: ...

class EdgeState(_message.Message):
    __slots__ = ("timestamp_us", "robot_state", "active_controller", "control_intent", "controller_sync_state", "controller_sync_reason")
    TIMESTAMP_US_FIELD_NUMBER: _ClassVar[int]
    ROBOT_STATE_FIELD_NUMBER: _ClassVar[int]
    ACTIVE_CONTROLLER_FIELD_NUMBER: _ClassVar[int]
    CONTROL_INTENT_FIELD_NUMBER: _ClassVar[int]
    CONTROLLER_SYNC_STATE_FIELD_NUMBER: _ClassVar[int]
    CONTROLLER_SYNC_REASON_FIELD_NUMBER: _ClassVar[int]
    timestamp_us: int
    robot_state: _asimov_state_pb2.RobotState
    active_controller: str
    control_intent: EdgeControlIntent
    controller_sync_state: EdgeControllerSyncState
    controller_sync_reason: EdgeControllerSyncReason
    def __init__(self, timestamp_us: _Optional[int] = ..., robot_state: _Optional[_Union[_asimov_state_pb2.RobotState, _Mapping]] = ..., active_controller: _Optional[str] = ..., control_intent: _Optional[_Union[EdgeControlIntent, str]] = ..., controller_sync_state: _Optional[_Union[EdgeControllerSyncState, str]] = ..., controller_sync_reason: _Optional[_Union[EdgeControllerSyncReason, str]] = ...) -> None: ...

class EdgeEvent(_message.Message):
    __slots__ = ("timestamp_us", "type", "source", "previous_controller", "active_controller", "detail")
    TIMESTAMP_US_FIELD_NUMBER: _ClassVar[int]
    TYPE_FIELD_NUMBER: _ClassVar[int]
    SOURCE_FIELD_NUMBER: _ClassVar[int]
    PREVIOUS_CONTROLLER_FIELD_NUMBER: _ClassVar[int]
    ACTIVE_CONTROLLER_FIELD_NUMBER: _ClassVar[int]
    DETAIL_FIELD_NUMBER: _ClassVar[int]
    timestamp_us: int
    type: EdgeEventType
    source: str
    previous_controller: str
    active_controller: str
    detail: str
    def __init__(self, timestamp_us: _Optional[int] = ..., type: _Optional[_Union[EdgeEventType, str]] = ..., source: _Optional[str] = ..., previous_controller: _Optional[str] = ..., active_controller: _Optional[str] = ..., detail: _Optional[str] = ...) -> None: ...

class EdgeRobotCommandResult(_message.Message):
    __slots__ = ("command_sequence", "timestamp_us", "code", "firmware_observation", "detail")
    COMMAND_SEQUENCE_FIELD_NUMBER: _ClassVar[int]
    TIMESTAMP_US_FIELD_NUMBER: _ClassVar[int]
    CODE_FIELD_NUMBER: _ClassVar[int]
    FIRMWARE_OBSERVATION_FIELD_NUMBER: _ClassVar[int]
    DETAIL_FIELD_NUMBER: _ClassVar[int]
    command_sequence: int
    timestamp_us: int
    code: EdgeRobotCommandResultCode
    firmware_observation: FirmwareObservation
    detail: str
    def __init__(self, command_sequence: _Optional[int] = ..., timestamp_us: _Optional[int] = ..., code: _Optional[_Union[EdgeRobotCommandResultCode, str]] = ..., firmware_observation: _Optional[_Union[FirmwareObservation, _Mapping]] = ..., detail: _Optional[str] = ...) -> None: ...

class FirmwareObservation(_message.Message):
    __slots__ = ("mode", "state_sequence")
    MODE_FIELD_NUMBER: _ClassVar[int]
    STATE_SEQUENCE_FIELD_NUMBER: _ClassVar[int]
    mode: _asimov_common_pb2.ControlMode
    state_sequence: int
    def __init__(self, mode: _Optional[_Union[_asimov_common_pb2.ControlMode, str]] = ..., state_sequence: _Optional[int] = ...) -> None: ...
