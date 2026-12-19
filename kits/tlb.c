// Linux page-stride timing example. Output is pages,ns per touch.
#define _POSIX_C_SOURCE 200809L
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <unistd.h>
static long positive(const char *s, long cap) {
    char *end;
    long n = strtol(s, &end, 10);
    if (*end || n < 1 || n > cap) exit(2);
    return n;
}
static double now(void) {
    struct timespec ts;
    if (clock_gettime(CLOCK_MONOTONIC, &ts)) exit(1);
    return ts.tv_sec + ts.tv_nsec * 1e-9;
}
int main(int argc, char **argv) {
    if (argc != 3) {
        fprintf(stderr, "Usage: %s pages trials\n", argv[0]);
        return 2;
    }
    long pages = positive(argv[1], 8192), trials = positive(argv[2], 100000);
    long stride = sysconf(_SC_PAGESIZE);
    if (stride < 1 || stride > (64L << 20) / pages) return 2;
    volatile unsigned char *p = calloc(pages, stride);
    if (!p) return 1;
    for (long i = 0; i < pages; i++) p[i * stride] = 1;
    double start = now();
    for (long t = 0; t < trials; t++)
        for (long i = 0; i < pages; i++) p[i * stride]++;
    double seconds = now() - start;
    printf("%ld,%.4f\n", pages, seconds * 1e9 / (pages * trials));
    free((void *)p);
    return 0;
}
