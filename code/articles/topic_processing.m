% Clean, measure, decide: count slow waves under strong mains hum.
fs = 1000;
t = (0:2*fs-1) / fs;
slow = sin(2*pi*2*t);                       % what we want: 2 waves per second
y = slow + 1.5 * sin(2*pi*50*t);            % what the sensor gives
h = ones(1, 20) / 20;                       % mean over 20 ms, one period of the hum
z = conv(y, h, 'valid');                    % clean
late = 9.5 / fs;                            % the average looks back by 9.5 samples
tz = t(20:end) - late;
ups = @(v) sum(v(1:end-1) < 0 & v(2:end) >= 0);       % crossings from below
fprintf('error before %.3f, after %.4f\n', std(y - slow, 1), std(z - sin(2*pi*2*tz), 1));
fprintf('upward crossings: true %d, before %d, after %d\n', ups(slow), ups(y), ups(z));
fprintf('the slow wave keeps %.1f %% of its height\n', 100 * max(z));
