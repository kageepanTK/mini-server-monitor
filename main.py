
from fastapi import FastAPI
from app.api.routes.metrics import router as metrics_router
from app.api.routes.alerts import router as alerts_router


app = FastAPI(
    title="Mini Server Monitoring API",
    version="1.0.0"
)

app.include_router(metrics_router)
app.include_router(alerts_router)


@app.get("/")
def home():
    return {
        "message": "Server Monitoring API is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


