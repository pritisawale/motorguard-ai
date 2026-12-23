# MotorGuard AI

MotorGuard AI is a React dashboard and Node.js API for industrial motor monitoring, maintenance records, alerts, and predictive maintenance demonstrations. A local Python service runs a trained model using the UCI AI4I 2020 Predictive Maintenance Dataset.

> **Current database status:** MongoDB Atlas persistence is currently unavailable. The backend's latest diagnostic retry reached a TLS handshake failure (`tlsv1 alert internal error`, SSL alert 80) and timed out after about 30 seconds; `/api/health/db` reported `disconnected`. Do not treat Atlas persistence as working. The frontend and backend can start, and the standalone ML worker can run locally, but API features that read or write database records require the Atlas connection to be restored.

## Features

- React pages for dashboard, motor monitoring and details, predictions, maintenance, alerts, reports, and settings.
- Backend REST routes for motors, predictions, alerts, and maintenance records, with pagination, filtering, validation, and motor CRUD.
- A calibrated Random Forest trained on the AI4I dataset; model predictions return a failure probability, status, threshold, model version, and input-range warnings.
- A separate demo rule-based assessment route. This is not the trained ML model and does not report an ML probability or remaining-useful-life estimate.
- Demo login/register state stored in browser `localStorage`; it is not server-side authentication.

## Architecture and technologies

```text
React 18 + Vite browser app
          |
          | HTTP / JSON
          v
Express 4 + Node.js REST API ---- Mongoose ---- MongoDB Atlas
          |
          | local child process for AI4I inference
          v
Python + pandas + scikit-learn + joblib model artifact
```

The frontend reads API records through `src/services/api.js` and the API collection hook. The backend runs on port `5000` by default; Vite serves the frontend on port `5173`. For a trained prediction, the backend validates the request, looks up the requested motor, invokes `backend/ml/prediction_service.py`, and stores the result in MongoDB. Therefore, the prediction API also depends on the database; local Python inference does not.

## Project structure

This source tree omits generated output and dependency directories such as `node_modules/`, `dist/`, and `backend/ml/.venv/`.

```text
.
├── .vscode/settings.json
├── ai/
│   ├── datasets/ai4i2020.csv
│   └── inspect_ai4i.py
├── backend/
│   ├── ml/
│   │   ├── artifacts/
│   │   │   ├── ai4i_failure_pipeline.joblib
│   │   │   └── training_metrics.json
│   │   ├── data/ai4i2020.csv
│   │   ├── .gitignore
│   │   ├── prediction_service.py
│   │   ├── train_model.py
│   │   ├── requirements.txt
│   │   ├── test_prediction_service.py
│   │   └── README.md
│   ├── scripts/seed-demo-motors.js
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/{Alert,MaintenanceRecord,Motor,Prediction}.js
│   │   ├── routes/{alerts,crudRouter,maintenance,motors,predictions}.js
│   │   ├── services/mlPredictionService.js
│   │   ├── utils/{api,predictionRules}.js
│   │   ├── app.js
│   │   └── server.js
│   ├── test/backend.test.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package-lock.json
│   └── package.json
├── docs/DEMO_GUIDE.md
├── public/favicon.svg
├── src/
│   ├── components/
│   │   ├── common/{ApiNotice,NotificationMenu,PlantSelector}.jsx
│   │   ├── layouts/{DashboardLayout,Navbar,Sidebar}.jsx
│   │   ├── AppLayout.jsx
│   │   ├── ComingSoon.jsx
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   └── StatCard.jsx
│   ├── data/
│   │   ├── {alerts,maintenance,motors,predictions}.js
│   ├── hooks/
│   │   └── useApiCollection.js
│   ├── pages/
│   │   ├── {Alerts,Dashboard,Landing,Login,Maintenance}.jsx
│   │   ├── {MotorDetails,MotorMonitoring,PredictionDetails}.jsx
│   │   └── {PredictiveAnalytics,Register,Reports,Settings}.jsx
│   ├── services/
│   │   └── api.js
│   ├── utils/
│   │   ├── apiMappers.js
│   │   └── auth.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

The local `backend/.env` file is intentionally omitted from the tree because it can contain credentials.

## Setup and run (Windows PowerShell)

Run these commands from the repository root. Node.js and npm must be installed.

```powershell
npm install
npm --prefix backend install
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

If you created `backend\.env` from the template, replace its placeholder connection string locally with the Atlas URI. Do not commit or share the URI. If `backend\.env` already exists, the command above leaves it untouched.

Start the backend and frontend in separate terminals:

```powershell
npm --prefix backend run dev
```

```powershell
npm run dev
```

Open `http://localhost:5173`. `npm --prefix backend start` is also available for a non-watch backend start.

Check backend and database health:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
Invoke-RestMethod http://localhost:5000/api/health/db
```

The general health route can respond successfully while the database health route reports `503` and `disconnected`.

## Environment variables

Never put credentials in frontend variables, documentation, screenshots, or source control.

| Variable | Where it is read | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `backend/.env` | Required MongoDB Atlas connection URI. Its value is secret. |
| `PORT` | `backend/.env` | Backend listen port; defaults to `5000`. |
| `MONGODB_DNS_SERVERS` | `backend/.env` | Optional comma-separated DNS server list applied by the backend process. |
| `ML_PYTHON_EXECUTABLE` | Backend process environment, commonly `backend/.env` | Optional Python executable override. If unset, the backend prefers `backend/ml/.venv` when present, then `python` on Windows. |
| `VITE_API_BASE_URL` | Root Vite environment, such as `.env.local` | Optional frontend API base URL; defaults to `http://localhost:5000/api`. |
| `NODE_ENV` | Listed in `backend/.env.example` | Template environment label; the backend source does not read it directly. |

## MongoDB Atlas prerequisites

Before database-backed pages and APIs can load or persist records, the Atlas project needs an available cluster, a database user, and a network access-list entry that permits the backend machine's source IP. Set the corresponding Atlas connection URI as `MONGODB_URI` in `backend/.env`; the backend selects the `motorguard_db` database.

The machine must be able to resolve the Atlas SRV record and complete the outbound MongoDB TLS handshake. The current observed failure is a TLS internal-error alert (80), not a confirmed working connection. The project configuration has not been changed to address it.

After `/api/health/db` reports `connected`, the optional seed command inserts the six demo motors (`M101`–`M106`) while preserving existing records with those IDs:

```powershell
npm --prefix backend run seed:demo
```

Do not run the seed expecting success while Atlas remains disconnected.

## AI4I dataset, training, and prediction

The model uses `backend/ml/data/ai4i2020.csv`, the UCI AI4I 2020 Predictive Maintenance Dataset. This is synthetic benchmark data, not live MotorGuard sensor history. The training script excludes identifiers and failure-mode indicator columns from the model features, creates stratified training/validation/test splits, fits a calibrated Random Forest pipeline, selects a decision threshold on a validation split, and writes:

- `backend/ml/artifacts/ai4i_failure_pipeline.joblib`
- `backend/ml/artifacts/training_metrics.json`

The current project tree already contains both artifacts. To recreate them from the repository root, using the Python 3.14 workflow documented for this project:

```powershell
py -3.14 -m venv backend\ml\.venv
backend\ml\.venv\Scripts\python.exe -m pip install -r backend\ml\requirements.txt
backend\ml\.venv\Scripts\python.exe backend\ml\train_model.py
```

The Node API starts the Python inference worker locally. To exercise that worker directly without MongoDB, provide one AI4I readings object on standard input:

```powershell
'{"type":"M","airTemperatureK":300.5,"processTemperatureK":310.5,"rotationalSpeedRpm":1500,"torqueNm":42.0,"toolWearMin":100}' | backend\ml\.venv\Scripts\python.exe backend\ml\prediction_service.py
```

This prints the model's actual JSON response for those inputs; no result is assumed here. The standalone command requires the ML dependencies and saved model artifact.

### Trained prediction API

The actual endpoint is `POST /api/predictions/ml/:motorId`. `motorId` must match a motor already stored in MongoDB (the seed script provides `M101` through `M106` after a successful database connection). The request body must contain only `inputReadings`, with all six AI4I fields:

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

Example PowerShell request (use an existing `Motor_ID`):

```powershell
$motorId = 'M101'
$body = @{
  inputReadings = @{
    type = 'M'
    airTemperatureK = 300.5
    processTemperatureK = 310.5
    rotationalSpeedRpm = 1500
    torqueNm = 42.0
    toolWearMin = 100
  }
} | ConvertTo-Json -Depth 4

Invoke-RestMethod -Method Post `
  -Uri "http://localhost:5000/api/predictions/ml/$motorId" `
  -ContentType 'application/json' `
  -Body $body
```

The endpoint responds with a created prediction record and model metadata. It cannot complete its motor lookup or save the prediction while Atlas is unavailable. The trained model takes explicit AI4I fields; it does not derive them from unrelated Motor telemetry.

A separate demo-only endpoint, `POST /api/predictions/rule-based/:motorId`, applies configured rules to a stored motor's temperature, vibration, and health. It is not a trained model prediction.

See [backend/ml/README.md](backend/ml/README.md) for additional dataset, model, and training details.

## Tests and verification

Run from the repository root:

```powershell
npm run build
npm --prefix backend test
backend\ml\.venv\Scripts\python.exe -m unittest discover -s backend\ml -p test_prediction_service.py -v
```

The frontend package provides a production build command; the backend uses Node's built-in test runner; the ML service tests use Python `unittest`. These tests do not establish that the current Atlas connection is working.
