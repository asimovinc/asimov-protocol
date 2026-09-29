#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_H
#define ASIMOV_PROTOCOL_ALERT_CATALOG_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "asimov_protocol/alert_catalog.generated.h"

#ifdef __cplusplus
extern "C" {
#endif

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

/*
 * Alert.id is uint32 on the protobuf wire. Keep this boundary raw instead of
 * accepting AlertId_E: C enum width is implementation-defined, and builds
 * using -fshort-enums can truncate an unknown future ID before the resolver
 * has a chance to reject it. AlertId_E remains the named catalog vocabulary.
 */
const char* get_alert_definition(uint32_t alert_id);

/*
 * Caller-owned output avoids returning the roughly 500-630 byte report by
 * value on 32-bit targets.
 */
void get_error_report(uint32_t value, ErrorReport_S* report);

#ifdef __cplusplus
}
#endif

#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_H */
