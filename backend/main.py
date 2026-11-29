from fastapi import FastAPI
from fastapi.responses import HTMLResponse

from .database import SessionLocal, engine, create_db

app = FastAPI()

@app.on_event("startup")
def on_startup():
    create_db()