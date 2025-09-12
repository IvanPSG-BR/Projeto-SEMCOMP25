from fastapi import FastAPI
from api import routes
import asyncio
import uvicorn

app = FastAPI(title="Stoody")

app.include_router(routes.router)

@app.get("/")
def root():
    return {"message": "Olá, Mundo!"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
