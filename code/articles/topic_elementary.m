% Impulse, step and ramp are relatives; clicks build every signal.
yes = {'False', 'True'};
n = -3:6;
d = double(n == 0);
u = double(n >= 0);
r = n .* u;
fprintf('%-8s%s\n', 'n', sprintf('%4d', n));
fprintf('%-8s%s\n', 'impulse', sprintf('%4d', d));
fprintf('%-8s%s\n', 'step', sprintf('%4d', u));
fprintf('%-8s%s\n', 'ramp', sprintf('%4d', r));
fprintf('running sum of the impulse is the step: %s\n', yes{1 + isequal(cumsum(d), u)});
fprintf('running sum of the step is the next ramp value: %s\n', yes{1 + isequal(cumsum(u), r + u)});
x = [3 -1 4 1 -5 9 2 -6 5 3];
built = zeros(size(x));
for k = 1:numel(n), built = built + x(k) * (n == n(k)); end
fprintf('sum of shifted clicks gives the signal back: %s\n', yes{1 + isequal(built, x)});
w = 0.7;
fprintf('Euler: |exp(jw) - (cos w + j sin w)| = %.1f\n', abs(exp(1i*w) - (cos(w) + 1i*sin(w))));
fprintf('capacitor after one time constant: %.3f V\n', 5 * exp(-0.01/0.1)^10);
