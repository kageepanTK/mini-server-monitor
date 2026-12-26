from app.database.connection import Base, engine

from app.models.metric import ServerMetric
from app.models.alert import Alert

Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")
