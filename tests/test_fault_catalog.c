#include <assert.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

#include "asimov_protocol/alert_catalog.h"

int main(void)
{
    const ResolvedAlert_S known = resolve_alert((asimov_io_Alert){
        .id = ALERT_BMS_LOW_SOC,
        .severity = UINT32_C(99),
    });
    assert(known.alert.severity == ALERT_SEVERITY_WARNING);
    assert(strcmp(known.description, "Battery state of charge is low.") == 0);

    const ResolvedAlert_S unknown = resolve_alert((asimov_io_Alert){
        .id = UINT32_MAX,
        .severity = UINT32_C(99),
    });
    assert(unknown.alert.severity == UINT32_C(99));
    assert(strcmp(unknown.description,
                  "Unrecognized firmware alert ID 4294967295.") == 0);

    const ErrorFlagsReport_S fault_only = resolve_error_flags(UINT32_C(2));
    const ErrorFlagsReport_S latch_and_fault = resolve_error_flags(UINT32_C(3));
    assert(!fault_only.latched);
    assert(latch_and_fault.latched);
    assert(fault_only.faults_count == latch_and_fault.faults_count);
    assert(fault_only.faults_count == 1U);
    assert(fault_only.faults[0].alert_id == ALERT_MOTOR_COMM_LOSS);

    const ErrorFlagsReport_S reserved = resolve_error_flags(UINT32_C(1) << 17);
    assert(reserved.faults_count == 1U);
    assert(!reserved.faults[0].has_alert_id);

    puts("C fault resolver OK");
    return 0;
}
