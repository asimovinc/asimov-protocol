#ifndef ASIMOV_DIAGNOSTICS_PB_H
#define ASIMOV_DIAGNOSTICS_PB_H

#include <stdint.h>

typedef struct {
    uint32_t id;
    uint32_t severity;
    float value;
    float threshold;
    uint32_t source_id;
} asimov_io_Alert;

#endif /* ASIMOV_DIAGNOSTICS_PB_H */
