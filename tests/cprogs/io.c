#include <stdio.h>
int main() {
    int age; float s1, s2, s3; char name[30], ch, c2;
    printf("Age? "); scanf("%d", &age);
    printf("Scores? "); scanf("%g %g %g", &s1, &s2, &s3);
    printf("Name? "); scanf("%s", name);
    scanf(" %c", &ch);
    printf("\n%s is %d, average %.2f, grade %c\n", name, age, (s1 + s2 + s3) / 3, ch);
    getchar(); c2 = getchar(); putchar(c2); putchar('\n');
    int n, sum = 0, v; scanf("%d", &n); for (int i = 0; i < n; i++) { scanf("%d", &v); sum += v; } printf("sum=%d\n", sum);
    int got = scanf("%d", &v); printf("got=%d\n", got);
    return 0;
}
