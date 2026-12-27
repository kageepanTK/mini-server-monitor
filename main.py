
from fastapi import FastAPI
from app.api.routes.metrics import router as metrics_router
from app.api.routes.alerts import router as alerts_router
from app.api.routes.auth import router as auth_router
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="Mini Server Monitoring API",
    version="1.0.0"
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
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


