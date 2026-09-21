from . import asimov_common_pb2 as _asimov_common_pb2
from . import asimov_state_pb2 as _asimov_state_pb2
from . import nanopb_pb2 as _nanopb_pb2
from google.protobuf.internal import enum_type_wrapper as _enum_type_wrapper
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class EdgeControllerSyncState(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    EDGE_CONTROLLER_SYNC_STATE_UNSPECIFIED: _ClassVar[EdgeControllerSyncState]
    EDGE_CONTROLLER_SYNC_STATE_WAITING_FOR_FIRMWARE_STATE: _ClassVar[EdgeControllerSyncState]
    EDGE_CONTROLLER_SYNC_STATE_WAITING_FOR_MATCHING_COMMAND: _ClassVar[EdgeControllerSyncState]
    EDGE_CONTROLLER_SYNC_STATE_SYNCHRONIZED: _ClassVar[EdgeControllerSyncState]

class EdgeEventType(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    EDGE_EVENT_UNSPECIFIED: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONTROLLER_CHANGE: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONTROLLER_SYNC_REQUIRED: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONTROLLER_SYNCHRONIZED: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONTROLLER_CONNECTED: _ClassVar[EdgeEventType]
    EDGE_EVENT_CONTROLLER_DISCONNECTED: _ClassVar[EdgeEventType]
    EDGE_EVENT_SAFETY_STOP: _ClassVar[EdgeEventType]
    EDGE_EVENT_SHUTDOWN: _ClassVar[EdgeEventType]

class EdgeRobotCommandResultCode(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    EDGE_ROBOT_COMMAND_RESULT_UNSPECIFIED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_ACCEPTED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_CONTROLLER_SYNCHRONIZED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_CONTROLLER_INACTIVE: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_CONTROLLER_UNSYNCHRONIZED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_FIRMWARE_STATE_UNKNOWN: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_FIRMWARE_DAMPED: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_INVALID_COMMAND: _ClassVar[EdgeRobotCommandResultCode]
    EDGE_ROBOT_COMMAND_RESULT_REJECTED_SHUTTING_DOWN: _ClassVar[EdgeRobotCommandResultCode]
EDGE_CONTROLLER_SYNC_STATE_UNSPECIFIED: EdgeControllerSyncState
EDGE_CONTROLLER_SYNC_STATE_WAITING_FOR_FIRMWARE_STATE: EdgeControllerSyncState
EDGE_CONTROLLER_SYNC_STATE_WAITING_FOR_MATCHING_COMMAND: EdgeControllerSyncState
EDGE_CONTROLLER_SYNC_STATE_SYNCHRONIZED: EdgeControllerSyncState
EDGE_EVENT_UNSPECIFIED: EdgeEventType
EDGE_EVENT_CONTROLLER_CHANGE: EdgeEventType
EDGE_EVENT_CONTROLLER_SYNC_REQUIRED: EdgeEventType
EDGE_EVENT_CONTROLLER_SYNCHRONIZED: EdgeEventType
EDGE_EVENT_CONTROLLER_CONNECTED: EdgeEventType
EDGE_EVENT_CONTROLLER_DISCONNECTED: EdgeEventType
EDGE_EVENT_SAFETY_STOP: EdgeEventType
EDGE_EVENT_SHUTDOWN: EdgeEventType
EDGE_ROBOT_COMMAND_RESULT_UNSPECIFIED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_ACCEPTED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_CONTROLLER_SYNCHRONIZED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_CONTROLLER_INACTIVE: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_CONTROLLER_UNSYNCHRONIZED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_FIRMWARE_STATE_UNKNOWN: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_FIRMWARE_DAMPED: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_INVALID_COMMAND: EdgeRobotCommandResultCode
EDGE_ROBOT_COMMAND_RESULT_REJECTED_SHUTTING_DOWN: EdgeRobotCommandResultCode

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
    __slots__ = ("timestamp_us", "robot_state", "active_controller", "controller_sync_state", "controller_sync_detail")
    TIMESTAMP_US_FIELD_NUMBER: _ClassVar[int]
    ROBOT_STATE_FIELD_NUMBER: _ClassVar[int]
    ACTIVE_CONTROLLER_FIELD_NUMBER: _ClassVar[int]
    CONTROLLER_SYNC_STATE_FIELD_NUMBER: _ClassVar[int]
    CONTROLLER_SYNC_DETAIL_FIELD_NUMBER: _ClassVar[int]
    timestamp_us: int
    robot_state: _asimov_state_pb2.RobotState
    active_controller: str
    controller_sync_state: EdgeControllerSyncState
    controller_sync_detail: str
    def __init__(self, timestamp_us: _Optional[int] = ..., robot_state: _Optional[_Union[_asimov_state_pb2.RobotState, _Mapping]] = ..., active_controller: _Optional[str] = ..., controller_sync_state: _Optional[_Union[EdgeControllerSyncState, str]] = ..., controller_sync_detail: _Optional[str] = ...) -> None: ...

class EdgeEvent(_message.Message):
    __slots__ = ("timestamp_us", "type", "source", "detail")
    TIMESTAMP_US_FIELD_NUMBER: _ClassVar[int]
    TYPE_FIELD_NUMBER: _ClassVar[int]
    SOURCE_FIELD_NUMBER: _ClassVar[int]
    DETAIL_FIELD_NUMBER: _ClassVar[int]
    timestamp_us: int
    type: EdgeEventType
    source: str
    detail: str
    def __init__(self, timestamp_us: _Optional[int] = ..., type: _Optional[_Union[EdgeEventType, str]] = ..., source: _Optional[str] = ..., detail: _Optional[str] = ...) -> None: ...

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
