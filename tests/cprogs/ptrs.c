#include <stdio.h>
#include <string.h>
#include <stdlib.h>
void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }
int *larger(int *x, int *y) { if (*x > *y) return x; else return y; }
int main() {
    int m = 10, n = 20; swap(&m, &n); printf("m = %d\nn = %d\n", m, n);
    int a = 15, b = 92; int *p = larger(&a, &b); printf("%d is larger\n", *p);
    char mainString[250] = "hello", add[250] = "world!!!";
    strcat(mainString, add); printf("%s\n", mainString);
    char s2[250] = "hello"; strncat(s2, add, 5); printf("%s %lu\n", s2, strlen(s2));
    strcpy(s2, add); printf("%s\n", s2);
    char str1[] = "hello", str2[] = "hell";
    printf("%d %d %d %d\n", strcmp(str1, "hello") == 0, strcmp(str1, str2) > 0, strcmp(str1, "hello world") < 0, strcmp(str1, "Hello") > 0);
    char ms[250] = "hello world, I can program now"; char *ptr = strchr(ms, 'o');
    printf("Character o is found at position %ld\n", ptr - ms + 1);
    printf("First occurrence: \"%s\"\n", ptr);
    char *q = strstr(ms, "ram"); if (q) printf("found: %s\n", q);
    char *d = strdup("copy me"); printf("Duplicated string is : %s\n", d); free(d);
    int arr[5]; for (int i = 0; i < 5; i++) arr[i] = i * i;
    int *pp = arr; printf("%d %d %d %ld\n", *(pp + 2), pp[3], *pp + 10, (pp + 4) - pp);
    int my[3][4] = {{0, 1, 2, 3}, {4, 5, 6, 7}, {8, 9, 10, 11}};
    printf("%d %lu %lu\n", my[2][1], sizeof(my), sizeof(my) / sizeof(my[0]));
    int flat[3][4] = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11}; printf("%d\n", flat[1][2]);
    char city[] = {'K', 'u', 'm', 'a', 's', 'i', '\0'}; printf("We live in %s (%lu)\n", city, sizeof(city));
    srand(42); int r1 = rand(), r2 = rand(); srand(1); printf("%d %d %d\n", r1 % 100, r2 % 100, rand());
    char buf[50]; sprintf(buf, "%d-%.1f", 7, 2.5); printf("%s\n", buf);
    for (char *c = ms; *c; c++) if (*c == ' ') *c = '_'; printf("%s\n", ms);
    return 0;
}
