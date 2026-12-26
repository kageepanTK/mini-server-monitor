from app.core.logger import logger

logger.debug("This is a debug message")
logger.info("Monitoring application started")
logger.warning("CPU usage is getting high")
logger.error("Failed to connect to database")
logger.critical("Monitoring application stopped unexpectedly")