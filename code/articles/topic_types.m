% Three questions: does it repeat, is the energy finite, is it even or odd?
n = 0:1999;
names = {'cos(0.2 pi n):', 'cos(n):       '};
signals = {cos(0.2*pi*n), cos(n)};
for i = 1:2
  x = signals{i};  found = 0;               % 0 means: none found
  for N = 1:999                             % smallest shift that changes nothing
    if max(abs(x(N+1:end) - x(1:end-N))) < 1e-9, found = N; break, end
  end
  fprintf('period of %s %d\n', names{i}, found);
end
dt = 0.001;
t = (0:19999) * dt;
decay = exp(-2*t);  sine = sin(2*pi*t);
for T = [5 10 20]
  k = 1:round(T/dt);
  fprintf('first %2d s: energy of decay %.3f, of sine %.3f\n', T, sum(decay(k).^2)*dt, sum(sine(k).^2)*dt);
end
s = (-1000:1000) / 1000;
x = exp(s);
even = (x + fliplr(x)) / 2;  odd = (x - fliplr(x)) / 2;
fprintf('energy %.2f = even %.2f + odd %.2f\n', sum(x.^2), sum(even.^2), sum(odd.^2));
