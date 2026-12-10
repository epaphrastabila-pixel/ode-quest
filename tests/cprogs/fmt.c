#include <stdio.h>
int main() {
    int a = 6, b = 3, c = 4;
    printf("%d %d %d\n", a + b * c / 2, 100 / 10 * 10, 100 + 200 / 10 - 3 * 10);
    printf("%g %g %g %g %g\n", 90.61f, 330.106375, 0.0001234, 123456789.0, 1e-5);
    printf("%.2f %5.1f|%-4d|%04d|%+d|%c%s|%x %X %o %#x\n", 2.675, 3.14159, 7, 42, 5, 65, "!", 255, 255, 8, 255);
    printf("%f %e %.0f %.0f %.0f %.1f %.3e\n", 1.0/3, 12345.678, 0.5, 1.5, 2.5, 0.25, 0.0);
    printf("%10.3f|%-10s|%10s|%.3s\n", -3.14159, "left", "right", "abcdef");
    float f = 6; int x = 9.99; float y = 3 / 2; float z = (float) 3 / 2;
    printf("%f %d %f %f\n", f, x, y, z);
    printf("%d %d %d %d\n", 9 / 4, -9 / 4, 9 % 4, -9 % 4);
    printf("%lu %lu %lu %lu %lu\n", sizeof(int), sizeof(char), sizeof(double), sizeof(float), sizeof(long));
    int i = 5; printf("%d ", i++); printf("%d ", i); printf("%d\n", ++i);
    unsigned int u = -1; printf("%u %d\n", u, (int)u);
    char ch = 'A' + 2; printf("%c %d\n", ch, ch);
    printf("%5.2f%%\n", 45.678);
    printf("%g %g %g %g\n", 100000.0, 1000000.0, 0.5, 2.0);
    double big = 1e21; printf("%.1f %g\n", big, big);
    printf("[%6.2e] [%G] [%-8.3g]\n", 0.000123456, 1e-10, 3.14159);
    return 0;
}
