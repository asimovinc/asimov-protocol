#include "asimov_protocol/alert_catalog.h"

#include "alert_catalog_data.generated.h"

const char* get_alert_definition(AlertId_E alert_id)
{
    if ((uint32_t)alert_id >= ALERT_COUNT) {
        return "Unrecognized firmware alert ID.";
    }
    return ALERT_CATALOG_DATA[alert_id].description;
}

ErrorReport_S get_error_report(uint32_t value)
{
    ErrorReport_S report = {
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
