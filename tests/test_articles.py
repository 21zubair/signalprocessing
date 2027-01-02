"""The programs of the articles still print what the page shows. MATLAB programs run in GNU Octave if it is there."""
import pathlib, shutil, subprocess, sys, unittest
HERE = pathlib.Path(__file__).resolve().parent.parent / "code" / "articles"
class Articles(unittest.TestCase):
    def run_all(self, command, ending):
        for f in sorted(HERE.glob("topic_*" + ending)):
            with self.subTest(f.name):
                out = subprocess.run([*command, str(f)], capture_output=True, text=True, timeout=120)
                self.assertEqual(out.returncode, 0, out.stderr[-400:])
                self.assertEqual(out.stdout, (HERE / "output" / (f.stem + ".txt")).read_text())
    def test_python(self):
        self.run_all([sys.executable, "-I"], ".py")
    @unittest.skipUnless(shutil.which("octave"), "GNU Octave is not installed")
    def test_matlab(self):
        self.run_all(["octave", "--no-gui", "-q"], ".m")
