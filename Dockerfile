
FROM python:3.12-slim

# Prevent Python from creating unnecessary cache files
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Install dependencies
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# Create a non-root application user
RUN addgroup --system appgroup && \
    adduser --system --ingroup appgroup appuser

# Copy application files
# Copy application files
COPY --chown=appuser:appgroup . .

# Create writable log directory
RUN mkdir -p /app/logs && \
    chown appuser:appgroup /app/logs

# Switch to non-root user
USER appuser

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
