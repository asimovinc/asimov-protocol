#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_H
#define ASIMOV_PROTOCOL_ALERT_CATALOG_H

#include <stdint.h>

#include "asimov_protocol/alert_catalog.generated.h"

#ifdef __cplusplus
extern "C" {
#endif

/** One reason an alert can give in its `why` field. */
typedef struct {
    uint8_t value;      /**< The number in AlertCondition.why. */
    const char* name;   /**< Its name in the catalog, such as "TOO_MANY". */
    const char* text;   /**< The sentence a person reads. */
} AlertReasonEntry_S;

/** What the catalog says about one alert. */
typedef struct {
    uint32_t code;                      /**< The number in AlertCondition.code, such as 1100. */
    const char* name;                   /**< Such as "MOTOR_OVERTEMP". */
    AlertSeverity_E severity;
    AlertPartKind_E parts;              /**< What the bits of AlertCondition.parts name. */
    const char* title;                  /**< One sentence: what is wrong. */
    const char* reading_unit;           /**< NULL: the alert carries no reading. */
    const AlertReasonEntry_S* reasons;  /**< NULL: the alert has only one reason. */
    uint8_t reasons_count;
} AlertCatalogEntry_S;

/**
 * The catalog's entry for an alert code, or NULL for a code the catalog does not have.
 * For a reader of the wire: pass AlertCondition.code. A newer firmware can send a code
 * this catalog does not know yet.
 */
const AlertCatalogEntry_S* get_alert_definition(uint32_t code);

/**
 * The catalog's entry for one of the alerts of AlertId_E, or NULL for a value that is
 * not one of them. For the code that raises alerts and holds them by their constant:
 * get_alert_definition_by_id(ALERT_MOTOR_OVERTEMP)->code is the number to send.
 */
const AlertCatalogEntry_S* get_alert_definition_by_id(AlertId_E alert);

/**
 * The entry for one value of an alert's `why`, or NULL when the alert does not list
 * that value (0 for an alert with only one reason, or a value from a newer catalog).
 */
const AlertReasonEntry_S* get_alert_reason(const AlertCatalogEntry_S* definition, uint32_t why);

#ifdef __cplusplus
}
#endif

#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_H */
