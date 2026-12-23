# MotorGuard AI4I failure prediction

The training data is the UCI AI4I 2020 Predictive Maintenance Dataset,
downloaded from <https://archive.ics.uci.edu/dataset/601/ai4i+2020+predictive+maintenance+dataset>.
UCI describes this 10,000-row dataset as synthetic data designed to reflect
industrial predictive-maintenance data. It is not a collection of live MotorGuard
telemetry. The dataset is licensed CC BY 4.0; cite Matzka (2020),
<https://doi.org/10.24432/C5HS5C>.

## Training

From the repository root on Windows:

```powershell
py -3.14 -m venv backend\ml\.venv
backend\ml\.venv\Scripts\python.exe -m pip install -r backend\ml\requirements.txt
backend\ml\.venv\Scripts\python.exe backend\ml\train_model.py
```

The script uses Pandas for loading and validation, makes a stratified holdout
split, fits the preprocessing and classifier pipeline, evaluates it, and saves
the pipeline plus metadata to `artifacts\ai4i_failure_pipeline.joblib`.
Holdout metrics are written to `artifacts\training_metrics.json`.

Failure-mode indicator columns (`TWF`, `HDF`, `PWF`, `OSF`, and `RNF`) and
identifiers are excluded from model features to prevent target leakage. The
classifier uses `Type`, air temperature (K), process temperature (K), rotational
speed (rpm), torque (Nm), and tool wear (min).

## Prediction API

`POST /api/predictions/ml/:motorId` accepts a `motorId` already present in the
Motor collection and an `inputReadings` object with the six AI4I model features.
The motor's existing telemetry is stored as context, but it is not substituted
for missing AI4I features. In particular, the current Motor schema does not
contain product `Type`, process temperature, torque, or tool wear; the API does
not invent values or convert unrelated vibration/electrical readings.

Example request:

```json
{
  "inputReadings": {
    "type": "M",
    "airTemperatureK": 300.5,
    "processTemperatureK": 310.5,
    "rotationalSpeedRpm": 1500,
    "torqueNm": 42.0,
    "toolWearMin": 100
  }
}
```

The Node API invokes `prediction_service.py` as a local Python worker using
`ML_PYTHON_EXECUTABLE` when set, otherwise the project `.venv` interpreter (or
`python`/`python3`). No separate network service or frontend change is required.
`failureProbability` is a fraction from 0 to 1 from the calibrated classifier.
`predictedStatus` uses a saved threshold selected to maximize F2 on a validation
split taken only from the training partition. Inputs outside the dataset's
observed numeric ranges are reported in `inputWarnings`.

The AI4I dataset has a low failure prevalence. Review the saved holdout precision,
recall, F1, ROC-AUC, and average precision before using predictions operationally.
