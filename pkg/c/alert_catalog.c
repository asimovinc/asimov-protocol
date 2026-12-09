#include "asimov_protocol/alert_catalog.h"

#include <stddef.h>

#include "alert_catalog_data.generated.h"

const AlertCatalogEntry_S* get_alert_definition(uint32_t code)
{
    for (uint32_t row = 0; row < ALERT_COUNT; ++row) {
        if (ALERT_CATALOG_DATA[row].code == code) {
            return &ALERT_CATALOG_DATA[row];
        }
    }
    return NULL;
}

const AlertCatalogEntry_S* get_alert_definition_by_id(AlertId_E alert)
{
    /* As an unsigned number, so that a negative value is rejected too. */
    const uint32_t row = (uint32_t)alert;
    return row < ALERT_COUNT ? &ALERT_CATALOG_DATA[row] : NULL;
}

const AlertReasonEntry_S* get_alert_reason(const AlertCatalogEntry_S* definition, uint32_t why)
{
    if (definition == NULL) {
        return NULL;
    }
    for (uint8_t index = 0; index < definition->reasons_count; ++index) {
        if (definition->reasons[index].value == why) {
            return &definition->reasons[index];
        }
    }
    return NULL;
}
