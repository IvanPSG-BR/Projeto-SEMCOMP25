from sqlalchemy import Column, Integer, String, ForeignKey, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker


Base = declarative_base()

engine = create_engine("sqlite:///./backend/stoody.db", echo=True)
sessionLocal = sessionmaker(bind=engine)

def db():
    conn = sessionLocal()

    try:
        return conn
    finally:
        conn.close()

class Livro(Base):
    __tablename__ = "livros"

    id = Column("id", Integer, primary_key=True, autoincrement=True)
    titulo = Column("titulo", String, index=True)
    autor = Column("autor", String, index=True)
    desc = Column("desc", String, index=True)
    enviado_por = ForeignKey("enviado_por", Integer, index=True)

    def __init__(self, titulo, autor, desc, enviado_por):
        self.titulo = titulo
        self.autor = autor
        self.desc = desc
        self.enviado_por = enviado_por

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column("id", Integer, primary_key=True, autoincrement=True)
    nome = Column("nome", String, index=True)
    tag = Column("tag", Integer, index=True)
    
    def __init__(self, nome, tag):
        self.nome = nome
        self.tag = tag

# Base.metadata.create_all(bind=engine)