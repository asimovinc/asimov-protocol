import {
  type AlertDefinition,
  AlertId,
  type AlertIdValue,
  asimovIo,
  asimovIoCommon,
  type DirectJointControl,
  getAlertDefinition,
  PROTOCOL_VERSION,
  partLabels,
  whyText,
} from "../gen/ts/dist/index.js";

// The wire version is a number a sender stamps on every message.
const protocolVersion: number = PROTOCOL_VERSION;
void protocolVersion;

const command: asimovIo.RobotCommand = new asimovIo.RobotCommand({
  mode: asimovIoCommon.ControlMode.HOLD,
  protocolVersion,
});
void command;
const direct: DirectJointControl = new asimovIo.DirectJointControl({ positions: [1] });
void direct;

const alertId: AlertIdValue = AlertId.BMS_LOW_SOC;

// A code from the wire may be one this catalog does not know: the lookup says so in its type.
const definition: AlertDefinition | undefined = getAlertDefinition(alertId);
// @ts-expect-error An unknown code has no definition, so the result must be checked first.
const unchecked: AlertDefinition = getAlertDefinition(1003);

if (definition !== undefined) {
  const title: string = definition.title;
  const labels: string[] = partLabels(definition, 0b11, ["L_Hip_Pitch", "L_Hip_Roll"]);
  const reason: string | undefined = whyText(definition, 1);
  void title;
  void labels;
  void reason;
}

void unchecked;
