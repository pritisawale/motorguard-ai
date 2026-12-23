# MotorGuard AI demo guide

This flow demonstrates the existing UI and ML implementation without implying that MongoDB Atlas persistence is available.

## 1. Install and configure locally

From the repository root in PowerShell:

```powershell
npm install
npm --prefix backend install
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

If needed, configure `MONGODB_URI` in your local `backend\.env` using your own Atlas connection details. Do not copy credentials into this guide, frontend files, or source control. See the root [README](../README.md) for all supported environment variable names and Atlas prerequisites.

## 2. Start the backend and frontend

In the first terminal:

```powershell
npm --prefix backend run dev
```

In a second terminal:

```powershell
npm run dev
```

Open `http://localhost:5173`.

## 3. Check backend and Atlas status

In PowerShell:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
Invoke-RestMethod http://localhost:5000/api/health/db
```

The general health endpoint checks that Express is running. It does not confirm database connectivity. **Atlas persistence is currently pending:** the latest diagnostic attempt timed out after about 30 seconds with `MongoNetworkError` and `tlsv1 alert internal error` (SSL alert 80); the database health route reported `disconnected`. While this persists, database-backed pages show an API notice and CRUD or saved predictions cannot be demonstrated. Do not claim a database save succeeded.

## 4. Explore the UI

1. Select **Log in**, then **Continue as Demo User**. This demo session is held in browser `localStorage`; it is not backed by a user-authentication API.
2. Visit the dashboard and the motor, prediction, maintenance, alert, report, and settings pages using the navigation.
3. Notice the unavailable-database message on pages that request saved records. Do not treat empty records as seeded demo data: the seed operation requires Atlas.

The registered motor IDs used by the optional seed script are `M101` through `M106`. Only attempt the seed after `/api/health/db` reports `connected`:

```powershell
npm --prefix backend run seed:demo
```

The script inserts missing demo motors and preserves existing records with those IDs.

## 5. Demonstrate local ML inference without Atlas

The Python worker uses the saved model artifact and does not need MongoDB when run directly. From the repository root, run:

```powershell
'{"type":"M","airTemperatureK":300.5,"processTemperatureK":310.5,"rotationalSpeedRpm":1500,"torqueNm":42.0,"toolWearMin":100}' | backend\ml\.venv\Scripts\python.exe backend\ml\prediction_service.py
```

This runs the actual saved model and prints its JSON response. The example is an input only; outputs depend on the artifact and are not pre-reported here. If the Python environment or model artifact is missing, follow the ML setup and training instructions in the root [README](../README.md).

## 6. Demonstrate the prediction API after Atlas is available

The API requires an existing motor record and a working database connection because it reads the motor and stores the prediction. Once Atlas health is `connected`, use an existing `Motor_ID` (for example `M101` only if it exists) with:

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

This calls `POST /api/predictions/ml/:motorId`. The readings must include exactly `type`, `airTemperatureK`, `processTemperatureK`, `rotationalSpeedRpm`, `torqueNm`, and `toolWearMin`. The API returns the actual model response and stored prediction; no example result is fabricated in this guide.

## 7. Run the existing tests

From the repository root:

```powershell
npm run build
npm --prefix backend test
backend\ml\.venv\Scripts\python.exe -m unittest discover -s backend\ml -p test_prediction_service.py -v
```

Passing these checks verifies the local frontend build, backend tests, and Python prediction-service tests; it does not verify Atlas connectivity.
