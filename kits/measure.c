// Linux only. Build with cc -O2 -Wall -Wextra measure.c -o measure
// Run ./measure > samples.json
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <sched.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/time.h>
#include <sys/wait.h>
#include <sys/utsname.h>
#include <time.h>
#include <unistd.h>

static void require(int ok, const char *what) {
    if (!ok) { perror(what); exit(EXIT_FAILURE); }
}
static long long ns(void) {
    struct timespec t;
    require(clock_gettime(CLOCK_MONOTONIC, &t) == 0, "clock_gettime");
    return t.tv_sec * 1000000000LL + t.tv_nsec;
}
static long long us(void) {
    struct timeval t;
    require(gettimeofday(&t, NULL) == 0, "gettimeofday");
    return t.tv_sec * 1000000LL + t.tv_usec;
}
static void exchange(int out, int in) {
    char token = 1;
    require(write(out, &token, 1) == 1, "write");
    require(read(in, &token, 1) == 1, "read");
}
int main(void) {
    const int calls=100000, rounds=5000, samples=7;
    struct utsname sys;
    require(uname(&sys)==0, "uname");
    cpu_set_t allowed;
    require(sched_getaffinity(0, sizeof allowed, &allowed)==0, "affinity");
    int core=0;
    while (core<CPU_SETSIZE && !CPU_ISSET(core,&allowed)) core++;
    require(core<CPU_SETSIZE,"no core available");
    CPU_ZERO(&allowed);
    CPU_SET(core,&allowed);
    require(sched_setaffinity(0,sizeof allowed,&allowed)==0,"pin");
    int fd=open("/dev/null",O_RDONLY);
    require(fd>=0,"open");
    int a[2], b[2];
    require(pipe(a)==0 && pipe(b)==0,"pipe");
    pid_t pid=fork();
    require(pid>=0,"fork");
    if (!pid) {
        close(a[1]); close(b[0]);
        for (int i=0; i<samples*rounds; ++i) {
            char token;
            if (read(a[0],&token,1)!=1 || write(b[1],&token,1)!=1) _exit(1);
        }
        _exit(0);
    }
    close(a[0]); close(b[1]);
    printf("{\"os\":\"%s %s\",\"arch\":\"%s\",\"cpu\":%d,\"calls\":%d,\"rounds\":%d,\"samples\":[",sys.sysname,sys.release,sys.machine,core,calls,rounds);
    for (int j=0; j<samples; ++j) {
        int zeros=0;
        long long best=0;
        for (int i=0;i<10000;i++) {
            long long first=us();
            long long delta=us()-first;
            if (delta==0) zeros++;
            if (delta>0 && (!best || delta<best)) best=delta;
        }
        char c;
        long long start=ns();
        for (int i=0;i<calls;i++) require(read(fd,&c,0)==0,"read zero");
        long long syscall_ns=ns()-start;
        start=ns();
        for(int i=0;i<rounds;i++) exchange(a[1],b[0]);
        long long pipe_ns=ns()-start;
        printf("%s[%d,%lld,%lld,%lld]",j?",":"",zeros,best,syscall_ns,pipe_ns);
    }
    int status;
    require(waitpid(pid,&status,0)==pid && WIFEXITED(status) && WEXITSTATUS(status)==0,"child");
    puts("]}");
    return 0;
}
