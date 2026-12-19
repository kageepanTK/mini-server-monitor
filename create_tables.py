
from app.database.connection import engine, Base
from app.models.metric import ServerMetric

Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")
