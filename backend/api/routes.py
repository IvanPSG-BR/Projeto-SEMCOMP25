from fastapi import APIRouter, Depends
from .database import db, Livro, Usuario
from sqlalchemy.orm import Session
import asyncio

router = APIRouter()

@router.get("/livros")
async def todos_livros():
    livros = db().query().all()

    for l in livros:
        await {"livro": l}
    
@router.post("/publicar")
async def publicar_livro(titulo: str, autor: str, desc: str | None, usuario: str, db = db()):
    novo_livro = Livro(titulo=titulo, autor=autor, desc=desc, enviado_por=usuario)
    db.add(novo_livro)
    db.commit()
    db.refresh(novo_livro)
    
    await {"message": "livro adicionado com sucesso!"}
