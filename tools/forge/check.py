import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from assets import inspect, Image
from routes import analyze


class Checks(unittest.TestCase):
    def test_routes(self):
        records = [dict(run=i, move=m, available_ms=420, required_ms=420, choices=1)
                   for i in range(2) for m in ('left', 'slide', 'left')]
        records[0]['choices'] = 0
        records[-1]['available_ms'] = 419
        report = analyze(records)
        self.assertEqual(report['distinct_fraction'], .5)
        self.assertEqual(report['common_triples'][0][1], 2)
        self.assertEqual(sum(n for _, n in report['transitions']), 4)
        self.assertEqual([r['line'] for r in report['review']], [1, 6])

    def test_empty(self):
        with self.assertRaises(ValueError):
            analyze([])

    def test_image(self):
        with TemporaryDirectory() as tmp:
            path = Path(tmp)/'map.png'
            Image.new('RGB', (2049, 2)).save(path)
            result = inspect(path)
            self.assertEqual(result['known_rgba8_bytes'], 2049*8)
            self.assertTrue(result['suggestions'])

    def test_visual(self):
        import numpy as np
        from visual import probe
        with TemporaryDirectory() as tmp:
            path = Path(tmp)/"repeat.png"
            pixels = np.tile(np.arange(16, dtype=np.uint8)*5, (64, 5))
            pixels[32:] += 100
            Image.fromarray(pixels).save(path)
            result = probe(path)
            self.assertEqual(result["strongest_boundary_y"], 32)
            self.assertIn((1.0, 16), result["correlation_and_lag_px"])

    def test_model(self):
        model = inspect(Path('src/assets/labrador.glb'))
        self.assertGreater(model['triangles'], 0)
        self.assertTrue(model['clips'])
        self.assertTrue(model['parts'][0]['local_dimensions'])


if __name__ == '__main__':
    unittest.main()
