# Multi-stage build für Frontend und Backend

# Stage 1: Frontend bauen
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
RUN npm run build

# Stage 2: Backend mit Frontend
FROM python:3.10-slim
WORKDIR /app

# System Dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Python Dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Frontend build kopieren
COPY --from=frontend-builder /app/frontend/build ./frontend/build

# Backend Code
COPY backend/ .

# Port exposieren
EXPOSE 5000

# Health Check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:5000/api/stats')"

# Flask starten mit Produktions-Server
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "4", "run:app"]
