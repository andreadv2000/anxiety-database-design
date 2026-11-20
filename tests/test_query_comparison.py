"""Regression checks for numeric driver differences and duplicate result rows."""
import sys
import unittest
from decimal import Decimal
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
from run_project import canonical

class QueryComparisonTests(unittest.TestCase):
    def test_union_integer_and_double_values_are_equivalent(self):
        self.assertEqual(canonical([{'value': 18}]), canonical([{'value': 18.0}]))

    def test_decimal_and_double_averages_are_equivalent(self):
        self.assertEqual(canonical([{'avg': Decimal('40.577749683945')}]),
                         canonical([{'avg': 40.577749683944}]))

    def test_duplicate_rows_are_preserved(self):
        self.assertNotEqual(canonical([{'value': 1}, {'value': 1}]), canonical([{'value': 1}]))

if __name__ == '__main__':
    unittest.main()
