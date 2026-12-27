FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

WORKDIR /app

# Copy the requirements first to speed up the build
COPY requirements.txt ./

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

USER nobody

EXPOSE 3000

CMD ["gunicorn", "website.wsgi", "--bind", "0.0.0.0:3000", "--threads", "8", "--no-control-socket"]
