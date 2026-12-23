from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    confusion_matrix,
    fbeta_score,
    f1_score,
    precision_recall_curve,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT / "data" / "ai4i2020.csv"
ARTIFACT_DIR = ROOT / "artifacts"
MODEL_PATH = ARTIFACT_DIR / "ai4i_failure_pipeline.joblib"
METRICS_PATH = ARTIFACT_DIR / "training_metrics.json"
DATASET_URL = (
    "https://archive.ics.uci.edu/dataset/601/"
    "ai4i+2020+predictive+maintenance+dataset"
)
TARGET = "Machine failure"
CATEGORICAL_FEATURES = ["Type"]
NUMERIC_FEATURES = [
    "Air temperature [K]",
    "Process temperature [K]",
    "Rotational speed [rpm]",
    "Torque [Nm]",
    "Tool wear [min]",
]
FEATURES = CATEGORICAL_FEATURES + NUMERIC_FEATURES
LEAKAGE_COLUMNS = ["TWF", "HDF", "PWF", "OSF", "RNF"]
RANDOM_STATE = 42


def load_training_data() -> tuple[pd.DataFrame, pd.Series, dict[str, Any]]:
    if not DATA_PATH.is_file():
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}")

    frame = pd.read_csv(DATA_PATH)
    required = set(FEATURES + [TARGET, *LEAKAGE_COLUMNS])
    missing_columns = sorted(required.difference(frame.columns))
    if missing_columns:
        raise ValueError(f"Dataset is missing required columns: {missing_columns}")

    target = pd.to_numeric(frame[TARGET], errors="coerce")
    invalid_target = target.notna() & ~target.isin([0, 1])
    if invalid_target.any():
        raise ValueError("Machine failure target must contain only 0, 1, or missing values")

    usable_rows = target.notna()
    features = frame.loc[usable_rows, FEATURES].copy()
    labels = target.loc[usable_rows].astype("int8")

    features["Type"] = features["Type"].where(
        features["Type"].isin(["L", "M", "H"]), np.nan
    )
    for column in NUMERIC_FEATURES:
        features[column] = pd.to_numeric(features[column], errors="coerce")

    if labels.nunique() != 2:
        raise ValueError("Training data must contain both failure classes")

    numeric_ranges = {
        column: {
            "min": float(features[column].min()),
            "max": float(features[column].max()),
        }
        for column in NUMERIC_FEATURES
    }
    metadata = {
        "dataset": "UCI AI4I 2020 Predictive Maintenance Dataset",
        "datasetUrl": DATASET_URL,
        "rowsInFile": int(len(frame)),
        "usableRows": int(len(features)),
        "droppedRowsMissingTarget": int((~usable_rows).sum()),
        "target": TARGET,
        "features": FEATURES,
        "excludedIdentifierAndLeakageColumns": [
            "UDI",
            "Product ID",
            *LEAKAGE_COLUMNS,
        ],
        "classCounts": {
            str(label): int(count)
            for label, count in labels.value_counts().sort_index().items()
        },
        "numericFeatureRanges": numeric_ranges,
        "typeValues": sorted(features["Type"].dropna().unique().tolist()),
    }
    return features, labels, metadata


def build_pipeline() -> CalibratedClassifierCV:
    categorical = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore")),
        ]
    )
    numeric = Pipeline(steps=[("imputer", SimpleImputer(strategy="median"))])
    preprocessor = ColumnTransformer(
        transformers=[
            ("categorical", categorical, CATEGORICAL_FEATURES),
            ("numeric", numeric, NUMERIC_FEATURES),
        ],
        remainder="drop",
    )
    base_pipeline = Pipeline(
        steps=[
            ("preprocess", preprocessor),
            (
                "classifier",
                RandomForestClassifier(
                    n_estimators=300,
                    min_samples_leaf=2,
                    class_weight="balanced_subsample",
                    random_state=RANDOM_STATE,
                    n_jobs=-1,
                ),
            ),
        ]
    )
    return CalibratedClassifierCV(
        estimator=base_pipeline,
        method="sigmoid",
        cv=3,
        n_jobs=1,
    )


def select_failure_threshold(
    pipeline: CalibratedClassifierCV,
    features: pd.DataFrame,
    labels: pd.Series,
) -> float:
    probabilities = pipeline.predict_proba(features)[:, 1]
    precision, recall, thresholds = precision_recall_curve(labels, probabilities)
    if thresholds.size == 0:
        raise ValueError("Validation data could not produce a decision threshold")
    f2_scores = (
        5 * precision[:-1] * recall[:-1]
        / (4 * precision[:-1] + recall[:-1] + 1e-12)
    )
    return float(thresholds[int(np.argmax(f2_scores))])


def train_and_evaluate() -> dict[str, Any]:
    features, labels, metadata = load_training_data()
    x_train, x_test, y_train, y_test = train_test_split(
        features,
        labels,
        test_size=0.2,
        random_state=RANDOM_STATE,
        stratify=labels,
    )
    x_fit, x_validation, y_fit, y_validation = train_test_split(
        x_train,
        y_train,
        test_size=0.2,
        random_state=RANDOM_STATE,
        stratify=y_train,
    )
    threshold_pipeline = build_pipeline()
    threshold_pipeline.fit(x_fit, y_fit)
    decision_threshold = select_failure_threshold(
        threshold_pipeline, x_validation, y_validation
    )

    pipeline = build_pipeline()
    pipeline.fit(x_train, y_train)

    probabilities = pipeline.predict_proba(x_test)[:, 1]
    predictions = (probabilities >= decision_threshold).astype("int8")
    metrics = {
        "testRows": int(len(y_test)),
        "threshold": decision_threshold,
        "accuracy": float(accuracy_score(y_test, predictions)),
        "precision": float(precision_score(y_test, predictions, zero_division=0)),
        "recall": float(recall_score(y_test, predictions, zero_division=0)),
        "f1": float(f1_score(y_test, predictions, zero_division=0)),
        "f2": float(fbeta_score(y_test, predictions, beta=2, zero_division=0)),
        "rocAuc": float(roc_auc_score(y_test, probabilities)),
        "averagePrecision": float(average_precision_score(y_test, probabilities)),
        "confusionMatrixLabels": [0, 1],
        "confusionMatrix": confusion_matrix(
            y_test, predictions, labels=[0, 1]
        ).tolist(),
        "testClassCounts": {
            str(label): int(count)
            for label, count in y_test.value_counts().sort_index().items()
        },
    }

    metadata.update(
        {
            "modelName": "calibrated-random-forest",
            "modelVersion": "uci-ai4i-rf-v1",
            "probabilityCalibration": "sigmoid, 3-fold stratified cross-validation",
            "thresholdSelection": "maximum F2 on a stratified validation split from training data",
            "decisionThreshold": decision_threshold,
            "randomState": RANDOM_STATE,
            "testSize": 0.2,
            "metrics": metrics,
        }
    )

    import joblib

    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {"pipeline": pipeline, "metadata": metadata},
        MODEL_PATH,
        compress=3,
    )
    METRICS_PATH.write_text(
        json.dumps(metadata, indent=2, allow_nan=False) + "\n",
        encoding="utf-8",
    )
    return metadata


if __name__ == "__main__":
    print(json.dumps(train_and_evaluate(), indent=2, allow_nan=False))
