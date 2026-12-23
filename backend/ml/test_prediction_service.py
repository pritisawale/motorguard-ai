import unittest

from prediction_service import PredictionInputError, predict, validate_readings


VALID_READINGS = {
    "type": "M",
    "airTemperatureK": 300.0,
    "processTemperatureK": 310.0,
    "rotationalSpeedRpm": 1500,
    "torqueNm": 42.0,
    "toolWearMin": 100,
}


class PredictionServiceTests(unittest.TestCase):
    def test_normalizes_valid_readings(self) -> None:
        normalized = validate_readings({**VALID_READINGS, "type": " l "})
        self.assertEqual(normalized["type"], "L")
        self.assertEqual(normalized["rotationalSpeedRpm"], 1500.0)

    def test_rejects_missing_and_unknown_fields(self) -> None:
        with self.assertRaises(PredictionInputError):
            validate_readings({"type": "L"})
        with self.assertRaises(PredictionInputError):
            validate_readings({**VALID_READINGS, "unexpected": 1})

    def test_rejects_invalid_numeric_and_temperature_order(self) -> None:
        with self.assertRaises(PredictionInputError):
            validate_readings({**VALID_READINGS, "torqueNm": True})
        with self.assertRaises(PredictionInputError):
            validate_readings({**VALID_READINGS, "processTemperatureK": 299})

    def test_saved_pipeline_returns_probability_and_class(self) -> None:
        result = predict(VALID_READINGS)
        self.assertGreaterEqual(result["failureProbability"], 0)
        self.assertLessEqual(result["failureProbability"], 1)
        self.assertIn(result["predictedStatus"], {"Failure", "No Failure"})
        self.assertEqual(result["modelVersion"], "uci-ai4i-rf-v1")


if __name__ == "__main__":
    unittest.main()
