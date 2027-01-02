% A ringing bell: one signal, and the numbers that describe it.
fs = 1000;                                  % samples per second
t = (0:fs-1) / fs;                          % one second of time
x = 2 * exp(-3*t) .* cos(2*pi*50*t);
energy = sum(x.^2) / fs;                    % sum times the sampling interval
exact = 2^2 / 2 * (1 - exp(-6)) / 6;        % integral of the envelope, mean of cos^2 is 1/2
fprintf('samples %d, largest value %.3f\n', numel(x), max(x));
fprintf('mean %.4f, RMS %.4f\n', mean(x), sqrt(mean(x.^2)));
fprintf('energy from the samples  %.3f\n', energy);
fprintf('energy from the integral %.3f\n', exact);
