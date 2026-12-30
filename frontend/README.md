
# ServerWatch – Mini Server Monitoring System

A real-time server monitoring platform built with Python, FastAPI, React and PostgreSQL. ServerWatch collects system performance metrics, monitors resource usage, detects threshold violations and displays server health through a web dashboard.

## Features

### Server Monitoring
- Collect CPU, memory and disk usage.
- Automatically collect metrics at configurable intervals.
- Monitor multiple servers using unique server IDs.
- Detect online and offline reporting status.

### Dashboard
- View total connected servers.
- Monitor average CPU and memory usage.
- View active alerts.
- Explore historical resource usage through charts.

### Alert Management
- Automatically detect high resource usage.
- Generate alerts when configured thresholds are exceeded.
- Prevent duplicate active alerts for the same server and metric.
- Automatically resolve alerts when usage returns below the threshold.
- View alert history and filter alerts.

### Authentication and Security
- JWT authentication for administrators.
- API-key authentication for metric collectors.
- Protected administrative API endpoints.
- Password hashing.

### Historical Monitoring
- Store metrics in PostgreSQL.
- Filter historical readings by time range and server.
- Display aggregated resource usage charts.

### Testing
- Automated backend tests using Pytest.
- API performance testing using Locust.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT, API Key |
| System Monitoring | psutil |
| Containerisation | Docker, Docker Compose |
| Testing | Pytest, Locust |
| Version Control | Git, GitHub |

## System Architecture

The application consists of three main parts:

1. **Monitoring Collector:** Collects system metrics using Python and psutil.
2. **Backend API:** FastAPI receives, validates and stores metrics, detects alerts and provides data to the frontend.
3. **Frontend Dashboard:** React retrieves monitoring information through REST APIs and displays it using tables, charts and alert panels.

Data flow:

Monitoring Agent → FastAPI → PostgreSQL → React Dashboard

## Project Structure

```text
mini-server-monitor/
│
├── app/
│   ├── api/
│   │   └── routes/
│   ├── core/
│   ├── database/
│   ├── models/
│   ├── schemas/
│   └── services/
│
├── collector/
│   ├── collector.py
│   └── logger.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── tests/
├── main.py
├── create_tables.py
├── create_admin.py
├── Dockerfile
├── docker-compose.yml
├── locustfile.py
├── requirements.txt
├── .env.example
└── README.md
```

## Prerequisites

Install the following before running the project:

- Python 3.12+
- Node.js and npm
- PostgreSQL or Docker Desktop
- Git
- Docker and Docker Compose

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/kageepanTK/mini-server-monitor.git
cd mini-server-monitor
```

### 2. Configure environment variables

Create your local environment file using the example:

```bash
cp .env.example .env
```

Configure the required database URL, JWT secret and collector settings.

Do not commit your actual `.env` file.

### 3. Set up the Python backend

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 4. Start PostgreSQL

Configure PostgreSQL and create the application database using your environment settings.

### 5. Create database tables

```bash
python create_tables.py
```

### 6. Create an administrator account

```bash
python create_admin.py
```

### 7. Start the FastAPI backend

```bash
uvicorn main:app --reload
```

Backend API:

http://localhost:8000

Swagger API documentation:

http://localhost:8000/docs

### 8. Start the React frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a frontend `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Frontend:

http://localhost:5173

### 9. Start the monitoring collector

Open another terminal in the project root:

```bash
source venv/bin/activate
python collector/collector.py
```

Configure the collector environment variables, including its API URL, server ID and API key, before starting it.

## Running with Docker

Configure the Docker environment file with the required database and application secrets.

Start the application:

```bash
docker compose up --build -d
```

View running containers:

```bash
docker compose ps
```

View API logs:

```bash
docker compose logs -f api
```

Stop the containers:

```bash
docker compose down
```

Note: Stopping containers with `docker compose down` preserves named database volumes. Avoid `docker compose down -v` unless you intentionally want to delete the database volume.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/login` | Administrator login |
| GET | `/api/v1/auth/me` | Get authenticated administrator |
| POST | `/api/v1/metrics` | Submit server metrics |
| GET | `/api/v1/metrics` | Retrieve historical metrics |
| GET | `/api/v1/metrics/latest-by-server` | Get latest metrics per server |
| GET | `/api/v1/metrics/history` | Get aggregated metric history |
| GET | `/api/v1/alerts` | Retrieve alert history |
| GET | `/api/v1/alerts/active` | Retrieve active alerts |
| GET | `/api/v1/alerts/{alert_id}` | Retrieve an individual alert |

Administrative endpoints require JWT authentication. Metric submission requires the collector API key.

## Running Tests

Run backend tests:

```bash
pytest -v
```

## Performance Testing

The project uses Locust to simulate multiple monitoring agents.

Load environment variables:

```bash
set -a
source .env
set +a
```

Start Locust:

```bash
locust -f locustfile.py --host http://localhost:8000
```

Open:

http://localhost:8089

Configure the number of simulated users and test duration through the Locust interface.

## Security Notes

- Keep JWT secrets and collector API keys private.
- Do not expose backend secrets in frontend environment variables.
- Do not commit `.env` or `.env.docker`.
- Use HTTPS and secure production configuration when deploying.

## Future Improvements

- Automated CI/CD with GitHub Actions.
- Cloud deployment.
- Advanced monitoring and reporting.
- More comprehensive automated security and integration tests.

## Author

**Kageepan**

GitHub: https://github.com/kageepanTK
