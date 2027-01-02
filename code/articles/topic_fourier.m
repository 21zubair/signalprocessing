% Coefficients of a square wave, and the overshoot that never goes away.
M = 200000;
t = ((0:M-1) + 0.5) / M;                    % one period, midpoints
x = ones(1, M);  x(t >= 0.5) = -1;
for k = 1:5
  c = mean(x .* exp(-2i*pi*k*t));
  rule = mod(k, 2) * 4 / (pi*k);
  fprintf('harmonic %d: amplitude %.4f, rule %.4f\n', k, 2*abs(c), rule);
end
fine = linspace(0, 0.25, 50001);
for top = [9 99 999]
  s = zeros(size(fine));
  for k = 1:2:top, s = s + 4/(pi*k) * sin(2*pi*k*fine); end
  [m, i] = max(s);
  fprintf('up to harmonic %3d: overshoot %.2f %% of the jump, at t = %.5f\n', top, 100*(m - 1)/2, fine(i));
end
k = 1:2:999;
fprintf('power in the harmonics up to 999: %.4f of 1\n', sum((4 ./ (pi*k)).^2 / 2));
