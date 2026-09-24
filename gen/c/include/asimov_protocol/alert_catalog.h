#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_H
#define ASIMOV_PROTOCOL_ALERT_CATALOG_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "asimov_protocol/alert_catalog.generated.h"
#include "proto/gen/c/asimov_diagnostics.pb.h"

typedef struct {
    asimov_io_Alert alert;
    char description[ALERT_DESCRIPTION_MAX_LENGTH];
} ResolvedAlert_S;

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
} ErrorFlagsReport_S;

ResolvedAlert_S resolve_alert(asimov_io_Alert alert);
ErrorFlagsReport_S resolve_error_flags(uint32_t value);

#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_H */
