from __future__ import annotations

import json
import math
import sys
from pathlib import Path
from typing import Any

import joblib
import pandas as pd


MODEL_PATH = Path(__file__).resolve().parent / "artifacts" / "ai4i_failure_pipeline.joblib"
FEATURE_MAP = {
    "type": "Type",
    "airTemperatureK": "Air temperature [K]",
    "processTemperatureK": "Process temperature [K]",
    "rotationalSpeedRpm": "Rotational speed [rpm]",
    "torqueNm": "Torque [Nm]",
    "toolWearMin": "Tool wear [min]",
}
NUMERIC_FIELDS = (
    "airTemperatureK",
    "processTemperatureK",
    "rotationalSpeedRpm",
    "torqueNm",
    "toolWearMin",
)


class PredictionInputError(ValueError):
    pass


def validate_readings(value: object) -> dict[str, str | float]:
    if not isinstance(value, dict):
        raise PredictionInputError("inputReadings must be a JSON object")

    missing = sorted(set(FEATURE_MAP).difference(value))
    unknown = sorted(set(value).difference(FEATURE_MAP))
    if missing:
        raise PredictionInputError(f"Missing inputReadings fields: {', '.join(missing)}")
    if unknown:
        raise PredictionInputError(f"Unsupported inputReadings fields: {', '.join(unknown)}")

    product_type = value["type"]
    if not isinstance(product_type, str) or product_type.strip().upper() not in {"L", "M", "H"}:
        raise PredictionInputError("type must be one of L, M, or H")

    normalized: dict[str, str | float] = {"type": product_type.strip().upper()}
    for field in NUMERIC_FIELDS:
        field_value = value[field]
        if isinstance(field_value, bool) or not isinstance(field_value, (int, float)):
            raise PredictionInputError(f"{field} must be a finite number")
        numeric_value = float(field_value)
        if not math.isfinite(numeric_value):
            raise PredictionInputError(f"{field} must be a finite number")
        if numeric_value < 0:
            raise PredictionInputError(f"{field} must be non-negative")
        normalized[field] = numeric_value

    if normalized["airTemperatureK"] <= 0 or normalized["processTemperatureK"] <= 0:
        raise PredictionInputError("Temperatures must be greater than zero Kelvin")
    if normalized["processTemperatureK"] <= normalized["airTemperatureK"]:
        raise PredictionInputError("processTemperatureK must exceed airTemperatureK")
    return normalized


def predict(readings: object) -> dict[str, Any]:
    normalized = validate_readings(readings)
    if not MODEL_PATH.is_file():
        raise FileNotFoundError("Trained model artifact is missing; train the model first")

    bundle = joblib.load(MODEL_PATH)
    frame = pd.DataFrame(
        [
            {
                column: normalized[field]
                for field, column in FEATURE_MAP.items()
            }
        ]
    )
    model = bundle["pipeline"]
    metadata = bundle["metadata"]
    probability = float(model.predict_proba(frame)[0, 1])
    decision_threshold = float(metadata["decisionThreshold"])
    predicted_class = int(probability >= decision_threshold)

    warnings = []
    ranges = metadata.get("numericFeatureRanges", {})
    for field in NUMERIC_FIELDS:
        column_range = ranges.get(FEATURE_MAP[field])
        if column_range and not (
            column_range["min"] <= normalized[field] <= column_range["max"]
        ):
            warnings.append(field)

    return {
        "failureProbability": probability,
        "predictedStatus": "Failure" if predicted_class == 1 else "No Failure",
        "decisionThreshold": decision_threshold,
        "modelVersion": metadata["modelVersion"],
        "inputWarnings": warnings,
        "inputReadings": normalized,
    }


def main() -> int:
    try:
        request = json.load(sys.stdin)
        result = predict(request)
    except json.JSONDecodeError:
        print("Input must be valid JSON", file=sys.stderr)
        return 2
    except PredictionInputError as error:
        print(str(error), file=sys.stderr)
        return 2
    except FileNotFoundError:
        print("Trained model artifact is unavailable", file=sys.stderr)
        return 3

    print(json.dumps(result, allow_nan=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
