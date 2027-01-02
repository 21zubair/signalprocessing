% A fast tone wears a mask, and a slow one can be rebuilt between its samples.
seen = @(f, fs) abs(f - fs * round(f / fs));
n = 0:39;
ten = cos(2*pi*10*n/40);  thirty = cos(2*pi*30*n/40);
fprintf('at 40 Hz: largest difference between 10 and 30 Hz %.6f\n', max(abs(ten - thirty)));
for f = [10 30 45 90]
  fprintf('%d Hz sampled at 40 Hz is seen at %.0f Hz\n', f, seen(f, 40));
end
fs = 50;                                    % rebuild 9 Hz from 50 samples a second
k = -2000:2000;                             % 80 seconds of samples
x = sin(2*pi*9*k/fs);
t = linspace(0, 1, 11) + 0.007;             % moments between the samples
rebuilt = zeros(size(t));
for i = 1:numel(t)
  u = pi * (t(i)*fs - k);                   % none of them is zero here
  rebuilt(i) = sum(x .* sin(u) ./ u);
end
true_x = sin(2*pi*9*t);
straight = interp1(k/fs, x, t);
fprintf('largest error with sinc %.4f, with straight lines %.4f\n', max(abs(rebuilt - true_x)), max(abs(straight - true_x)));
