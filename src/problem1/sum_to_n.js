// ES6 functional Reduce method
var sum_to_n_a = (n) =>
    Array.from({ length: n }, (_, i) => i + 1)
         .reduce((acc, val) => acc + val, 0);

// Sử dụng công thức toán học.
var sum_to_n_b = function(n) {
    // Tổng của n số tự nhiên đầu tiên là n(n + 1)/2
    return (n * (n + 1)) / 2;
};

// Sử dụng đệ quy.
var sum_to_n_c = function(n) {
    if (n <= 1) return n;
    return n + sum_to_n_c(n - 1);
};