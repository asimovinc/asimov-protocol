from . import asimov_command_pb2 as _asimov_command_pb2
from google.protobuf.internal import containers as _containers
from google.protobuf.internal import enum_type_wrapper as _enum_type_wrapper
from google.protobuf import descriptor as _descriptor
from google.protobuf import message as _message
from typing import ClassVar as _ClassVar, Iterable as _Iterable, Mapping as _Mapping, Optional as _Optional, Union as _Union

DESCRIPTOR: _descriptor.FileDescriptor

class ImageEncoding(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    IMAGE_ENCODING_UNSPECIFIED: _ClassVar[ImageEncoding]
    IMAGE_ENCODING_BGR8: _ClassVar[ImageEncoding]
    IMAGE_ENCODING_JPEG: _ClassVar[ImageEncoding]
    IMAGE_ENCODING_H264_ANNEX_B: _ClassVar[ImageEncoding]

class AudioEncoding(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    AUDIO_ENCODING_UNSPECIFIED: _ClassVar[AudioEncoding]
    AUDIO_ENCODING_PCM_S16LE: _ClassVar[AudioEncoding]
    AUDIO_ENCODING_OPUS: _ClassVar[AudioEncoding]

class RecordingSessionAction(int, metaclass=_enum_type_wrapper.EnumTypeWrapper):
    __slots__ = ()
    RECORDING_SESSION_ACTION_UNSPECIFIED: _ClassVar[RecordingSessionAction]
    RECORDING_SESSION_ACTION_STARTED: _ClassVar[RecordingSessionAction]
    RECORDING_SESSION_ACTION_ENDED: _ClassVar[RecordingSessionAction]
IMAGE_ENCODING_UNSPECIFIED: ImageEncoding
IMAGE_ENCODING_BGR8: ImageEncoding
IMAGE_ENCODING_JPEG: ImageEncoding
IMAGE_ENCODING_H264_ANNEX_B: ImageEncoding
AUDIO_ENCODING_UNSPECIFIED: AudioEncoding
AUDIO_ENCODING_PCM_S16LE: AudioEncoding
AUDIO_ENCODING_OPUS: AudioEncoding
RECORDING_SESSION_ACTION_UNSPECIFIED: RecordingSessionAction
RECORDING_SESSION_ACTION_STARTED: RecordingSessionAction
RECORDING_SESSION_ACTION_ENDED: RecordingSessionAction

class Header(_message.Message):
    __slots__ = ("capture_time_ns", "capture_monotonic_ns", "sequence")
    CAPTURE_TIME_NS_FIELD_NUMBER: _ClassVar[int]
    CAPTURE_MONOTONIC_NS_FIELD_NUMBER: _ClassVar[int]
    SEQUENCE_FIELD_NUMBER: _ClassVar[int]
    capture_time_ns: int
    capture_monotonic_ns: int
    sequence: int
    def __init__(self, capture_time_ns: _Optional[int] = ..., capture_monotonic_ns: _Optional[int] = ..., sequence: _Optional[int] = ...) -> None: ...

class AppliedCommand(_message.Message):
    __slots__ = ("header", "source", "command")
    HEADER_FIELD_NUMBER: _ClassVar[int]
    SOURCE_FIELD_NUMBER: _ClassVar[int]
    COMMAND_FIELD_NUMBER: _ClassVar[int]
    header: Header
    source: str
    command: _asimov_command_pb2.RobotCommand
    def __init__(self, header: _Optional[_Union[Header, _Mapping]] = ..., source: _Optional[str] = ..., command: _Optional[_Union[_asimov_command_pb2.RobotCommand, _Mapping]] = ...) -> None: ...

class ImageFrame(_message.Message):
    __slots__ = ("header", "frame_id", "width", "height", "stride_bytes", "encoding", "data", "key_frame")
    HEADER_FIELD_NUMBER: _ClassVar[int]
    FRAME_ID_FIELD_NUMBER: _ClassVar[int]
    WIDTH_FIELD_NUMBER: _ClassVar[int]
    HEIGHT_FIELD_NUMBER: _ClassVar[int]
    STRIDE_BYTES_FIELD_NUMBER: _ClassVar[int]
    ENCODING_FIELD_NUMBER: _ClassVar[int]
    DATA_FIELD_NUMBER: _ClassVar[int]
    KEY_FRAME_FIELD_NUMBER: _ClassVar[int]
    header: Header
    frame_id: str
    width: int
    height: int
    stride_bytes: int
    encoding: ImageEncoding
    data: bytes
    key_frame: bool
    def __init__(self, header: _Optional[_Union[Header, _Mapping]] = ..., frame_id: _Optional[str] = ..., width: _Optional[int] = ..., height: _Optional[int] = ..., stride_bytes: _Optional[int] = ..., encoding: _Optional[_Union[ImageEncoding, str]] = ..., data: _Optional[bytes] = ..., key_frame: bool = ...) -> None: ...

class AudioFrame(_message.Message):
    __slots__ = ("header", "stream_id", "sample_rate_hz", "channel_count", "samples_per_channel", "encoding", "data")
    HEADER_FIELD_NUMBER: _ClassVar[int]
    STREAM_ID_FIELD_NUMBER: _ClassVar[int]
    SAMPLE_RATE_HZ_FIELD_NUMBER: _ClassVar[int]
    CHANNEL_COUNT_FIELD_NUMBER: _ClassVar[int]
    SAMPLES_PER_CHANNEL_FIELD_NUMBER: _ClassVar[int]
    ENCODING_FIELD_NUMBER: _ClassVar[int]
    DATA_FIELD_NUMBER: _ClassVar[int]
    header: Header
    stream_id: str
    sample_rate_hz: int
    channel_count: int
    samples_per_channel: int
    encoding: AudioEncoding
    data: bytes
    def __init__(self, header: _Optional[_Union[Header, _Mapping]] = ..., stream_id: _Optional[str] = ..., sample_rate_hz: _Optional[int] = ..., channel_count: _Optional[int] = ..., samples_per_channel: _Optional[int] = ..., encoding: _Optional[_Union[AudioEncoding, str]] = ..., data: _Optional[bytes] = ...) -> None: ...

class Pose3D(_message.Message):
    __slots__ = ("header", "parent_frame_id", "child_frame_id", "x", "y", "z", "quat_w", "quat_x", "quat_y", "quat_z")
    HEADER_FIELD_NUMBER: _ClassVar[int]
    PARENT_FRAME_ID_FIELD_NUMBER: _ClassVar[int]
    CHILD_FRAME_ID_FIELD_NUMBER: _ClassVar[int]
    X_FIELD_NUMBER: _ClassVar[int]
    Y_FIELD_NUMBER: _ClassVar[int]
    Z_FIELD_NUMBER: _ClassVar[int]
    QUAT_W_FIELD_NUMBER: _ClassVar[int]
    QUAT_X_FIELD_NUMBER: _ClassVar[int]
    QUAT_Y_FIELD_NUMBER: _ClassVar[int]
    QUAT_Z_FIELD_NUMBER: _ClassVar[int]
    header: Header
    parent_frame_id: str
    child_frame_id: str
    x: float
    y: float
    z: float
    quat_w: float
    quat_x: float
    quat_y: float
    quat_z: float
    def __init__(self, header: _Optional[_Union[Header, _Mapping]] = ..., parent_frame_id: _Optional[str] = ..., child_frame_id: _Optional[str] = ..., x: _Optional[float] = ..., y: _Optional[float] = ..., z: _Optional[float] = ..., quat_w: _Optional[float] = ..., quat_x: _Optional[float] = ..., quat_y: _Optional[float] = ..., quat_z: _Optional[float] = ...) -> None: ...

class RecordingSessionEvent(_message.Message):
    __slots__ = ("header", "action", "room", "participants", "reason", "recording_id", "rcs_session_id", "key_prefix")
    HEADER_FIELD_NUMBER: _ClassVar[int]
    ACTION_FIELD_NUMBER: _ClassVar[int]
    ROOM_FIELD_NUMBER: _ClassVar[int]
    PARTICIPANTS_FIELD_NUMBER: _ClassVar[int]
    REASON_FIELD_NUMBER: _ClassVar[int]
    RECORDING_ID_FIELD_NUMBER: _ClassVar[int]
    RCS_SESSION_ID_FIELD_NUMBER: _ClassVar[int]
    KEY_PREFIX_FIELD_NUMBER: _ClassVar[int]
    header: Header
    action: RecordingSessionAction
    room: str
    participants: _containers.RepeatedScalarFieldContainer[str]
    reason: str
    recording_id: str
    rcs_session_id: str
    key_prefix: str
    def __init__(self, header: _Optional[_Union[Header, _Mapping]] = ..., action: _Optional[_Union[RecordingSessionAction, str]] = ..., room: _Optional[str] = ..., participants: _Optional[_Iterable[str]] = ..., reason: _Optional[str] = ..., recording_id: _Optional[str] = ..., rcs_session_id: _Optional[str] = ..., key_prefix: _Optional[str] = ...) -> None: ...
