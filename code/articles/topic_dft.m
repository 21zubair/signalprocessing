% The DFT from its formula, the FFT from its idea, and the library.
% The FFT is written without recursion: short transforms first, then pairs of them.
signals = {[1 2 3 4], []};
N = 1024;
n = 0:N-1;
signals{2} = sin(2*pi*100*n/N) + 0.3*cos(2*pi*300*n/N) + 0.1;
result = cell(1, 2);
for i = 1:2
  X = signals{i}(:);                        % one column: N transforms of length 1
  L = numel(X);  X = X.';  count = 0;       % columns hold sample 1, 2, 3, ...
  while size(X, 1) < L
    len = size(X, 1);  half = size(X, 2) / 2;
    E = X(:, 1:half);  O = X(:, half+1:end);        % even and odd samples
    w = exp(-1i*pi*(0:len-1).'/len);
    wO = repmat(w, 1, half) .* O;
    X = [E + wO; E - wO];                   % the butterflies
    count = count + len * half;
  end
  result{i} = X.';
end
v = result{1};  s = '';
for k = 1:4, s = [s sprintf('%.0f%+.0fj, ', real(v(k)), imag(v(k)))]; end
fprintf('DFT of 1 2 3 4: %s\n', s(1:end-2));
x = signals{2};  fast = result{2};
W = exp(-2i*pi*(n'*n)/N);
direct = (W * x.').';
library = fft(x);
fprintf('largest difference direct and fast %.6f, fast and library %.6f\n', max(abs(direct - fast)), max(abs(fast - library)));
fprintf('products: direct %d, fast %d, ratio %.1f\n', N*N, count, N*N/count);
A = abs(fast(1:N/2)) / N;
A(2:end) = 2 * A(2:end);
s = '';
for k = find(A > 0.05), s = [s sprintf('bin %d height %.2f, ', k-1, A(k))]; end
fprintf('lines: %s\n', s(1:end-2));
