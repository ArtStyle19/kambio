#!/usr/bin/env bash
set -e

if [ ! -f .env ]; then
  cp .env.example .env
  echo "Generated .env from .env.example — set SECRET_KEY before production"
fi

if [ ! -d .venv ]; then
  python3 -m venv .venv
  .venv/bin/pip install -r requirements.txt
fi

source .venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
