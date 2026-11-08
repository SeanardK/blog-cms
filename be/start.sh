#!/bin/sh
set -e
if [ "$RUN_MIGRATIONS" = "true" ]; then
  python manage.py migrate --noinput
fi
if [ "$RUN_SEED" = "true" ]; then
  python manage.py seed_demo
fi
exec gunicorn shared.config.wsgi:application \
  --bind 0.0.0.0:8000 --workers 1 --threads 8 --timeout 30 --graceful-timeout 20 --keep-alive 75
