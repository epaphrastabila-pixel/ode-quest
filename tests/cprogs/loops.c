#include <stdio.h>
int main() {
    int q = 5; while (q < 8) { printf("%d\t", q); q++; } printf("\n");
    int b = 10; while (b >= 7) { b--; printf("%d\t", b); } printf("\n");
    int m = 1; do { printf("%d\t", m); m++; } while (m >= 5); printf("\n");
    for (int c = 1; c < 10; c *= 2) printf("%d\t", c);
    printf("\nDone\n");
    int x = 10, y = 0;
    while (x < 15) { if (x % 2 == 0) y += x; else y--; printf("%d\t", y); x++; }
    printf("\n");
    for (int i = 1; i <= 3; i++) { for (int j = 1; j <= i; j++) printf("*"); printf("\n"); }
    int k; for (k = 0; k < 10; k++) { if (k == 2) continue; if (k == 6) break; printf("%d ", k); }
    printf("\n");
    char g = 'y';
    switch (g) { case 'y': printf("Ghanaians are hospitable people\n"); case 'n': printf("fall\n"); break; default: printf("def\n"); }
    int s = 0; for (int i = 0; i < 1000000; i++) s += i % 7; printf("%d\n", s);
    return 0;
}
