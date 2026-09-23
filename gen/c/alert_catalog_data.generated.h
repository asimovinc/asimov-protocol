/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */
#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_DATA_GENERATED_H
#define ASIMOV_PROTOCOL_ALERT_CATALOG_DATA_GENERATED_H

#include <stdbool.h>
#include <stdint.h>

#include "asimov_protocol/alert_catalog.generated.h"

typedef struct {
    AlertId_E alert_id;
    AlertSeverity_E severity;
    const char* description;
} AlertCatalogEntry_S;

typedef struct {
    uint8_t bit;
    uint32_t flag;
    bool has_alert_id;
    AlertId_E alert_id;
    const char* description;
} ErrorFlagCatalogEntry_S;

extern const AlertCatalogEntry_S ALERT_CATALOG_DATA[ALERT_COUNT];
extern const ErrorFlagCatalogEntry_S ERROR_FLAG_CATALOG_DATA[ERROR_FLAGS_WORD_BITS];

#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_DATA_GENERATED_H */
