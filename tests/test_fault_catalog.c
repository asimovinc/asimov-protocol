#include <assert.h>
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

#include "asimov_protocol/alert_catalog.h"

/* A code has four digits: the subsystem, the group, and two for the alert in the group. */
#define FIRST_CODE UINT32_C(1000)
#define LAST_CODE  UINT32_C(9999)

/* A code of a listed group (motors, thermal) that the catalog gives to no alert. */
#define UNUSED_CODE UINT32_C(1199)

/* Numbers that are not the code of an alert. */
#define NUMBER_WITH_THREE_DIGITS  UINT32_C(999)
#define NUMBER_WITH_FIVE_DIGITS   UINT32_C(10000)
#define CODE_IN_A_SPARE_SUBSYSTEM LAST_CODE

/* Values of AlertId_E that are not alerts. */
#define ID_PAST_THE_LAST_ALERT ((AlertId_E)ALERT_COUNT)
#define ID_BELOW_THE_FIRST     ((AlertId_E)-1)

static uint32_t code_of_row(uint32_t row)
{
    return get_alert_definition_by_id((AlertId_E)row)->code;
}

static void test_every_alert_has_a_row_with_a_code_of_its_own(void)
{
    for (uint32_t row = 0; row < ALERT_COUNT; ++row) {
        const AlertCatalogEntry_S* definition = get_alert_definition_by_id((AlertId_E)row);
        assert(definition != NULL);
        assert(definition->code >= FIRST_CODE && definition->code <= LAST_CODE);
        assert(get_alert_definition(definition->code) == definition);
        assert(definition->name != NULL && definition->title != NULL);
        assert((definition->reasons == NULL) == (definition->reasons_count == 0));
    }
}

static void test_the_rows_are_in_order_of_code(void)
{
    for (uint32_t row = 1; row < ALERT_COUNT; ++row) {
        assert(code_of_row(row - 1) < code_of_row(row));
    }
}

static void test_an_alert_has_one_constant_for_its_row_and_one_for_its_code(void)
{
    assert(ALERT_MOTORS_NO_FEEDBACK == 0);
    assert(ALERT_CODE_MOTORS_NO_FEEDBACK == 1000);
    assert(ALERT_CODE_BMS_LOW_SOC == 4101);
    assert(get_alert_definition_by_id(ALERT_BMS_LOW_SOC)->code == ALERT_CODE_BMS_LOW_SOC);
    assert(get_alert_definition(ALERT_CODE_BMS_LOW_SOC) == get_alert_definition_by_id(ALERT_BMS_LOW_SOC));
}

/* A row number sent or looked up as a code by mistake finds nothing: every row
 * number is below the first code. */
static void test_a_row_number_is_never_a_code(void)
{
    assert(ALERT_COUNT <= FIRST_CODE);
    for (uint32_t row = 0; row < ALERT_COUNT; ++row) {
        assert(get_alert_definition(row) == NULL);
    }
}

static void test_a_definition_gives_name_title_and_reading_unit(void)
{
    const AlertCatalogEntry_S* low_battery = get_alert_definition(ALERT_CODE_BMS_LOW_SOC);
    assert(low_battery != NULL);
    assert(strcmp(low_battery->name, "BMS_LOW_SOC") == 0);
    assert(strcmp(low_battery->title, "The battery is low.") == 0);
    assert(strcmp(low_battery->reading_unit, "%") == 0);
    assert(low_battery->severity == ALERT_SEVERITY_WARNING);
    assert(low_battery->parts == ALERT_PARTS_ROBOT);

    assert(get_alert_definition(ALERT_CODE_MOTOR_OVERCURRENT)->reading_unit == NULL);
    assert(get_alert_definition(ALERT_CODE_MOTOR_OVERCURRENT)->parts == ALERT_PARTS_MOTOR);
}

static void test_unknown_codes_have_no_definition(void)
{
    assert(get_alert_definition(0) == NULL);
    assert(get_alert_definition(UNUSED_CODE) == NULL);
    assert(get_alert_definition(NUMBER_WITH_THREE_DIGITS) == NULL);
    assert(get_alert_definition(NUMBER_WITH_FIVE_DIGITS) == NULL);
    assert(get_alert_definition(CODE_IN_A_SPARE_SUBSYSTEM) == NULL);
    assert(get_alert_definition(UINT32_MAX) == NULL);
}

static void test_values_that_are_not_alerts_have_no_definition(void)
{
    assert(get_alert_definition_by_id(ID_PAST_THE_LAST_ALERT) == NULL);
    assert(get_alert_definition_by_id(ID_BELOW_THE_FIRST) == NULL);
}

static void test_reasons_are_found_by_their_value(void)
{
    const AlertCatalogEntry_S* overtemp = get_alert_definition_by_id(ALERT_MOTOR_OVERTEMP);
    const AlertReasonEntry_S* reported = get_alert_reason(overtemp, ALERT_WHY_MOTOR_OVERTEMP_REPORTED);
    assert(reported != NULL);
    assert(reported->value == ALERT_WHY_MOTOR_OVERTEMP_REPORTED);
    assert(strcmp(reported->name, "REPORTED") == 0);

    assert(get_alert_reason(overtemp, ALERT_WHY_ONLY_REASON) == NULL);
    assert(get_alert_reason(overtemp, UINT32_MAX) == NULL);
    assert(get_alert_reason(get_alert_definition_by_id(ALERT_FALL_DETECTED), ALERT_WHY_ONLY_REASON) == NULL);
    assert(get_alert_reason(NULL, ALERT_WHY_MOTOR_OVERTEMP_REPORTED) == NULL);
}

static void test_named_parts_have_their_bit_numbers(void)
{
    assert(ALERT_THREAD_IMU == 0);
    assert(ALERT_THREAD_COUNT == 6);
    assert(ALERT_BATTERY_PROTECTION_CELL_OVERVOLTAGE == 0);
    assert(ALERT_BATTERY_PROTECTION_SHORT_CIRCUIT == 10);
}

int main(void)
{
    test_every_alert_has_a_row_with_a_code_of_its_own();
    test_the_rows_are_in_order_of_code();
    test_an_alert_has_one_constant_for_its_row_and_one_for_its_code();
    test_a_row_number_is_never_a_code();
    test_a_definition_gives_name_title_and_reading_unit();
    test_unknown_codes_have_no_definition();
    test_values_that_are_not_alerts_have_no_definition();
    test_reasons_are_found_by_their_value();
    test_named_parts_have_their_bit_numbers();

    puts("C alert catalog OK");
    return 0;
}
