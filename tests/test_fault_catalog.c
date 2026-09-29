#include <assert.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

#include "asimov_protocol/alert_catalog.h"

int main(void)
{
    assert(strcmp(get_alert_definition(ALERT_BMS_LOW_SOC),
                  "Battery state of charge is low.") == 0);
    assert(strcmp(get_alert_definition(UINT32_C(300)),
                  "Unrecognized firmware alert ID.") == 0);
    assert(strcmp(get_alert_definition(UINT32_MAX),
                  "Unrecognized firmware alert ID.") == 0);

    ErrorReport_S fault_only;
    ErrorReport_S latch_and_fault;
    get_error_report(UINT32_C(2), &fault_only);
    get_error_report(UINT32_C(3), &latch_and_fault);
    assert(!fault_only.latched);
    assert(latch_and_fault.latched);
    assert(fault_only.faults_count == latch_and_fault.faults_count);
    assert(fault_only.faults_count == 1U);
    assert(fault_only.faults[0].has_alert_id);
    assert(fault_only.faults[0].alert_id == ALERT_MOTOR_COMM_LOSS);

    ErrorReport_S reserved;
    get_error_report(UINT32_C(1) << 17, &reserved);
    assert(reserved.faults_count == 1U);
    assert(!reserved.faults[0].has_alert_id);
    assert(reserved.faults[0].alert_id == ALERT_COUNT);

    ErrorReport_S all_bits;
    get_error_report(UINT32_MAX, &all_bits);
    assert(all_bits.latched);
    assert(all_bits.faults_count == ERROR_FLAGS_WORD_BITS - 1U);
    assert(all_bits.faults[all_bits.faults_count - 1U].bit == 31U);

    puts("C fault resolver OK");
    return 0;
}
