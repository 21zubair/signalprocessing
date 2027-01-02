% The same signal seen twice. Energy is equal, and a delay changes only the phase.
fs = 500;  N = 1000;
t = (0:N-1) / fs;
x = 2 * sin(2*pi*24*t) + 0.5 * sin(2*pi*50*t);
X = fft(x);
A = 2 * abs(X(1:N/2)) / N;
f = (0:N/2-1) * fs / N;
for k = find(A > 0.1)
  fprintf('line at %.1f Hz, height %.3f\n', f(k), A(k));
end
fprintf('energy in time %.3f, in frequency %.3f\n', sum(x.^2), sum(abs(X).^2) / N);
late = circshift(x, [0 7]);                 % seven samples later
Y = fft(late);
k = 48 + 1;                                 % the bin of 24 Hz, counted from 1
fprintf('height at 24 Hz after the delay %.3f\n', 2 * abs(Y(k)) / N);
fprintf('phase turned by %.4f rad, rule says %.4f rad\n', angle(Y(k) / X(k)), -2*pi*24*7/fs);
