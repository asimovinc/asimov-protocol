#include "asimov_protocol/alert_catalog.h"

#include <stdio.h>

#include "alert_catalog_data.generated.h"

ResolvedAlert_S resolve_alert(asimov_io_Alert alert)
{
    ResolvedAlert_S resolved = { .alert = alert };
    if (alert.id < ALERT_COUNT) {
        const AlertCatalogEntry_S* definition = &ALERT_CATALOG_DATA[alert.id];
        resolved.alert.severity = (uint32_t)definition->severity;
        (void)snprintf(resolved.description, sizeof(resolved.description),
                       "%s", definition->description);
    } else {
        (void)snprintf(resolved.description, sizeof(resolved.description),
                       "Unrecognized firmware alert ID %lu.",
                       (unsigned long)alert.id);
    }
    return resolved;
}

ErrorFlagsReport_S resolve_error_flags(uint32_t value)
{
    ErrorFlagsReport_S report = {
        .value = value,
        .latched = (value & FAULT_DAMP_LATCHED_FLAG) != 0U,
    };
    for (uint8_t bit = 0; bit < ERROR_FLAGS_WORD_BITS; ++bit) {
        const ErrorFlagCatalogEntry_S* definition = &ERROR_FLAG_CATALOG_DATA[bit];
        if (definition->flag == FAULT_DAMP_LATCHED_FLAG ||
            (value & definition->flag) == 0U) {
            continue;
        }

        SafetyFault_S* fault = &report.faults[report.faults_count++];
        fault->bit = definition->bit;
        fault->flag = definition->flag;
        fault->has_alert_id = definition->has_alert_id;
        fault->alert_id = definition->alert_id;
        fault->description = definition->description;
    }
    return report;
}
