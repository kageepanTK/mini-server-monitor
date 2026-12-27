from app.database.connection import Base, engine

from app.models.metric import ServerMetric
from app.models.alert import Alert
from app.models.admin import Admin

Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")
