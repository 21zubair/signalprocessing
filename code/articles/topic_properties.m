% Find amplitude, frequency and phase of a wave, then its strength.
fs = 1000;
t = (0:fs-1) / fs;
x = 0.5 + 1.8 * cos(2*pi*7*t + 0.6);
y = x - mean(x);                                       % 1. remove the mean
X = abs(fft(y));
[~, k] = max(X(1:fs/2+1));                             % 2. highest line of the spectrum
f = (k - 1) * fs / numel(y);                           %    index 1 is 0 Hz
w = 2*pi*f;
a = 2 * mean(y .* cos(w*t));                           % 3. compare with cosine and sine
b = 2 * mean(y .* sin(w*t));
A = hypot(a, b);  phase = atan2(-b, a);
rmsv = sqrt(mean(y.^2));
fprintf('frequency %.0f Hz, period %.1f ms\n', f, 1000/f);
fprintf('amplitude %.3f, phase %.3f rad, mean %.3f\n', A, phase, mean(x));
fprintf('RMS %.4f, amplitude / sqrt(2) %.4f\n', rmsv, A/sqrt(2));
fprintf('crest factor %.3f\n', max(abs(y)) / rmsv);
fprintf('level against an RMS value of 1: %.2f dB\n', 20*log10(rmsv));
