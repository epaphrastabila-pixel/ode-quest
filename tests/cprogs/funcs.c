#include <stdio.h>
float calcArea(float rad);
void avg(int a, int b, int c);
int funct1(int k);
int factorial(int); int recfactorial(int); int fibonacci(int);
int x = 50;
void show();
int main() {
    float r = 10.25, y = calcArea(r);
    printf("the area of a circle of radius %g is %g\n", r, y);
    avg(3, 4, 5); printf("Done!\n");
    for (int a = 0; a < 5; a++) printf("%d\t", funct1(a));
    printf("\n");
    printf("non-recursive: %d! = %d\n", 10, factorial(10));
    printf("recursive: %d! = %d\n", 10, recfactorial(10));
    for (int i = 0; i < 8; ++i) printf("%d\t", fibonacci(i));
    printf("\n"); show(); printf("%d\n", x);
    return 0;
}
float calcArea(float rad) { float a; a = 3.142 * rad * rad; return (a); }
void avg(int a, int b, int c) { int w = (a + b + c) / 3; printf("The average of %d, %d and %d is %d\n", a, b, c, w); }
int funct1(int k) { static int j = 0; j += k; return (j); }
int factorial(int x) { for (int i = x; i > 1; --i) { x = x * (i - 1); } return x; }
int recfactorial(int x) { if (x <= 1) { return 1; } return x * recfactorial(x - 1); }
int fibonacci(int i) { if (i == 0 || i == 1) { return i; } return fibonacci(i - 1) + fibonacci(i - 2); }
void show() { int z = 20; printf("%d\n%d\n", z, x); x = 7; }
