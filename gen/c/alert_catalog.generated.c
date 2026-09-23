/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */
#include "asimov_protocol/alert_catalog.generated.h"

#include <stdio.h>

static const char* const kAlertDescriptions[ALERT_COUNT] = {
    "Motor communication was lost.",
    "A motor drew too much current.",
    "A motor became too hot.",
    "The IMU stopped reporting correctly.",
    "A firmware thread stopped responding.",
    "A motor encoder reported an error.",
    "Reserved critical alert slot 6.",
    "A fall was detected.",
    "The motion policy became unstable.",
    "A tumble was detected.",
    "Some motors stopped responding.",
    "A joint moved outside its configured limit.",
    "Battery management communication was lost.",
    "The battery management system reported a protection condition.",
    "The motion policy stopped producing valid results.",
    "Reserved critical alert slot 15.",
    "A motor driver reported a fault.",
    "A motor temperature is high.",
    "IMU accuracy is degraded.",
    "The CAN bus is reporting errors.",
    "The motion policy loop is running late.",
    "A CAN response timed out.",
    "The CAN bus entered bus-off state.",
    "A CAN transmission failed.",
    "A motor supply voltage is too low.",
    "A motor brake voltage is too high.",
    "CAN bus utilization is high.",
    "Battery state of charge is low.",
    "Motor gains exceeded the physical range and were clamped.",
    "Reserved warning alert slot 29.",
    "Reserved warning alert slot 30.",
    "Reserved warning alert slot 31.",
    "The control mode changed.",
    "Reserved info alert slot 33.",
    "IMU data is stale.",
    "IMU calibration quality is low.",
    "Motion policy inference exceeded its timeout.",
    "The motion policy missed a deadline.",
    "A motor was missing during discovery.",
    "Motion policy inference timing is unstable.",
    "The IMU update rate dropped below the expected rate.",
    "A battery cell temperature is high.",
    "Reserved info alert slot 42.",
    "Reserved info alert slot 43.",
    "Reserved info alert slot 44.",
    "Reserved info alert slot 45.",
    "Reserved info alert slot 46.",
    "Reserved info alert slot 47.",
};

static const AlertSeverity_E kAlertSeverities[ALERT_COUNT] = {
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_CRITICAL,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_WARNING,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
    ALERT_SEVERITY_INFO,
};

static const char* const kUnknownFaultDescriptions[ERROR_FLAGS_WORD_BITS] = {
    "Unrecognized firmware safety fault (bit 0).",
    "Unrecognized firmware safety fault (bit 1).",
    "Unrecognized firmware safety fault (bit 2).",
    "Unrecognized firmware safety fault (bit 3).",
    "Unrecognized firmware safety fault (bit 4).",
    "Unrecognized firmware safety fault (bit 5).",
    "Unrecognized firmware safety fault (bit 6).",
    "Unrecognized firmware safety fault (bit 7).",
    "Unrecognized firmware safety fault (bit 8).",
    "Unrecognized firmware safety fault (bit 9).",
    "Unrecognized firmware safety fault (bit 10).",
    "Unrecognized firmware safety fault (bit 11).",
    "Unrecognized firmware safety fault (bit 12).",
    "Unrecognized firmware safety fault (bit 13).",
    "Unrecognized firmware safety fault (bit 14).",
    "Unrecognized firmware safety fault (bit 15).",
    "Unrecognized firmware safety fault (bit 16).",
    "Unrecognized firmware safety fault (bit 17).",
    "Unrecognized firmware safety fault (bit 18).",
    "Unrecognized firmware safety fault (bit 19).",
    "Unrecognized firmware safety fault (bit 20).",
    "Unrecognized firmware safety fault (bit 21).",
    "Unrecognized firmware safety fault (bit 22).",
    "Unrecognized firmware safety fault (bit 23).",
    "Unrecognized firmware safety fault (bit 24).",
    "Unrecognized firmware safety fault (bit 25).",
    "Unrecognized firmware safety fault (bit 26).",
    "Unrecognized firmware safety fault (bit 27).",
    "Unrecognized firmware safety fault (bit 28).",
    "Unrecognized firmware safety fault (bit 29).",
    "Unrecognized firmware safety fault (bit 30).",
    "Unrecognized firmware safety fault (bit 31).",
};

ResolvedAlert_S resolve_alert(asimov_io_Alert alert)
{
    ResolvedAlert_S resolved = { .alert = alert };
    if (alert.id < ALERT_COUNT) {
        resolved.alert.severity = (uint32_t)kAlertSeverities[alert.id];
        (void)snprintf(resolved.description, sizeof(resolved.description),
                       "%s", kAlertDescriptions[alert.id]);
    } else {
        (void)snprintf(resolved.description, sizeof(resolved.description),
                       "Unrecognized firmware alert ID %lu.",
                       (unsigned long)alert.id);
    }
    return resolved;
}

ErrorFlagsReport_S resolve_error_flags(uint32_t value)
{
    ErrorFlagsReport_S report = { .value = value, .latched = value != 0U };
    for (uint8_t bit = 0; bit < ERROR_FLAGS_WORD_BITS; ++bit) {
        const uint32_t flag = UINT32_C(1) << bit;
        if (flag == FAULT_DAMP_LATCHED_FLAG || (value & flag) == 0U) {
            continue;
        }
        SafetyFault_S* fault = &report.faults[report.faults_count++];
        fault->bit = bit;
        fault->flag = flag;
        const int alert_id = (int)bit - ERROR_FLAGS_FIRST_ALERT_BIT;
        if (alert_id >= 0 && alert_id < ALERTS_PER_SEVERITY) {
            fault->has_alert_id = true;
            fault->alert_id = (AlertId_E)alert_id;
            fault->description = kAlertDescriptions[alert_id];
        } else {
            fault->description = kUnknownFaultDescriptions[bit];
        }
    }
    return report;
}
