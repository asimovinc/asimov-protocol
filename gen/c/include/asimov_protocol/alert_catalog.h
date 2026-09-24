#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_H
#define ASIMOV_PROTOCOL_ALERT_CATALOG_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "asimov_protocol/alert_catalog.generated.h"
typedef struct {
    uint8_t bit;
    uint32_t flag;
    bool has_alert_id;
    AlertId_E alert_id; /* Valid only when has_alert_id is true. */
    const char* description;
} SafetyFault_S;

typedef struct {
    uint32_t value;
    bool latched;
    SafetyFault_S faults[ERROR_FLAGS_WORD_BITS - 1];
    size_t faults_count;
} ErrorReport_S;

const char* get_alert_definition(AlertId_E alert_id);
ErrorReport_S get_error_report(uint32_t value);

#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_H */
