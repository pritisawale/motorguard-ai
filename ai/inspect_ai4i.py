"""Inspect the UCI AI4I 2020 predictive maintenance CSV without modifying it."""

from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd

TARGET_COLUMN = "Machine failure"
IDENTIFIER_COLUMNS = {"UDI", "Product ID"}
FAILURE_LABEL_COLUMNS = {"TWF", "HDF", "PWF", "OSF", "RNF"}


def inspect_dataset(csv_path: Path) -> None:
    if not csv_path.is_file():
        raise FileNotFoundError(
            f"Dataset not found: {csv_path}. Expected datasets/ai4i2020.csv."
        )

    data = pd.read_csv(csv_path, low_memory=False)
    if TARGET_COLUMN not in data.columns:
        raise ValueError(f"Required target column {TARGET_COLUMN!r} is missing.")

    print(f"Dataset: {csv_path}")
    print(f"Rows: {len(data)}")
    print(f"Columns: {len(data.columns)}")

    print("\nColumns and data types:")
    for column, dtype in data.dtypes.items():
        print(f"- {column}: {dtype}")

    print("\nMissing values by column:")
    missing = data.isna().sum()
    for column, count in missing.items():
        print(f"- {column}: {count}")

    print(f"\nDuplicate rows: {int(data.duplicated().sum())}")

    print(f"\nTarget labels for {TARGET_COLUMN!r}:")
    for label, count in data[TARGET_COLUMN].value_counts(dropna=False, sort=False).items():
        print(f"- {label!r}: {count}")

    excluded = {TARGET_COLUMN} | IDENTIFIER_COLUMNS | FAILURE_LABEL_COLUMNS
    excluded_present = [column for column in data.columns if column in excluded]
    features = [column for column in data.columns if column not in excluded]

    print(f"\nTarget: {TARGET_COLUMN}")
    print(f"Excluded identifiers/target-derived labels: {excluded_present}")
    print(f"Candidate input features ({len(features)}): {features}")
    print(
        "Feature note: failure-mode label columns and row/product identifiers are "
        "excluded as predictors to avoid leakage or identifier-based fitting. "
        "Review domain suitability before training."
    )


def main() -> None:
    project_root = Path(__file__).resolve().parents[1]
    default_path = project_root / "datasets" / "ai4i2020.csv"

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "csv_path",
        nargs="?",
        type=Path,
        default=default_path,
        help="Dataset path (defaults to datasets/ai4i2020.csv).",
    )
    args = parser.parse_args()
    inspect_dataset(args.csv_path.resolve())


if __name__ == "__main__":
    main()
