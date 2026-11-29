import os
from dotenv import load_dotenv

from fastapi import FastAPI
from fastapi.responses import HTMLResponse

from .database import SessionLocal, engine, create_db

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

app = FastAPI()

@app.on_event("startup")
def on_startup():
    create_db()