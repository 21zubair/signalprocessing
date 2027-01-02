% An FIR low-pass from its formula beside the simplest IIR low-pass.
fs = 1000;  fc = 50;  M = 100;              % rate, edge, order
n = 0:M;
u = 2*fc/fs * (n - M/2);
s = ones(size(u));  k = u ~= 0;  s(k) = sin(pi*u(k)) ./ (pi*u(k));
h = 2*fc/fs * s .* (0.54 - 0.46*cos(2*pi*n/M));
h = h / sum(h);                             % gain 1 at 0 Hz
a = exp(-2*pi*fc/fs);                       % y[n] = a y[n-1] + (1 - a) x[n]
gain_fir = @(f) abs(sum(h .* exp(-2i*pi*f/fs*n)));
gain_iir = @(f) abs((1 - a) / (1 - a*exp(-2i*pi*f/fs)));
for f = [10 50 70 100 200]
  fprintf('%3d Hz: FIR %7.1f dB, IIR %6.1f dB\n', f, 20*log10(gain_fir(f)), 20*log10(gain_iir(f)));
end
t = (0:fs-1) / fs;
x = sin(2*pi*10*t) + sin(2*pi*100*t);
y = filter(h, 1, x);
z = filter(1 - a, [1 -a], x);
clean = sin(2*pi*10*(t - M/2/fs));
e1 = y - clean;  e2 = z - sin(2*pi*10*t);
fprintf('delay of the FIR filter: %.0f ms\n', M/2/fs*1000);
fprintf('error after settling: FIR %.4f, IIR against the input wave %.4f\n', std(e1(M+1:end), 1), std(e2(M+1:end), 1));
fprintf('products per sample: FIR %d, IIR 2\n', M + 1);
