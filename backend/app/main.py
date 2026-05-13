from datetime import timedelta

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from . import auth, crud, models, schemas
from .database import engine, get_db
from .auth import create_access_token
from .config import settings

# Ne pas créer les tables au démarrage pour éviter les erreurs si MySQL n'est pas disponible
# models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Transport Régional - Gestion des Recettes",
    description="API pour gérer les recettes d'une société de transport régional.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def init_admin_user(db: Session):
    admin_username = "admin"
    admin_password = "Transport123"
    if not crud.get_user_by_username(db, admin_username):
        crud.create_user(
            db,
            schemas.UserCreate(username=admin_username, password=admin_password, full_name="Administrateur"),
        )


@app.on_event("startup")
def startup_event():
    try:
        # Créer les tables si elles n'existent pas
        models.Base.metadata.create_all(bind=engine)
        db = next(get_db())
        init_admin_user(db)
    except Exception as e:
        # Si la base de données n'est pas disponible, on continue quand même
        # Les tables seront créées lors de la première requête réussie
        print(f"Avertissement: Impossible de créer les tables au démarrage: {e}")
        pass


@app.post("/login", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = crud.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Nom d'utilisateur ou mot de passe incorrect.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/revenues", response_model=list[schemas.RevenueOut])
def list_revenues(skip: int = 0, limit: int = 100, route: str | None = None, current_user: models.User = Depends(auth.get_current_active_user), db: Session = Depends(get_db)):
    return crud.get_revenues(db, skip=skip, limit=limit, route=route)


@app.post("/revenues", response_model=schemas.RevenueOut, status_code=status.HTTP_201_CREATED)
def create_revenue(revenue: schemas.RevenueCreate, current_user: models.User = Depends(auth.get_current_active_user), db: Session = Depends(get_db)):
    return crud.create_revenue(db, revenue)


@app.get("/revenues/{revenue_id}", response_model=schemas.RevenueOut)
def retrieve_revenue(revenue_id: int, current_user: models.User = Depends(auth.get_current_active_user), db: Session = Depends(get_db)):
    db_revenue = crud.get_revenue(db, revenue_id)
    if not db_revenue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable.")
    return db_revenue


@app.put("/revenues/{revenue_id}", response_model=schemas.RevenueOut)
def update_revenue(revenue_id: int, revenue: schemas.RevenueUpdate, current_user: models.User = Depends(auth.get_current_active_user), db: Session = Depends(get_db)):
    db_revenue = crud.update_revenue(db, revenue_id, revenue)
    if not db_revenue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable.")
    return db_revenue


@app.delete("/revenues/{revenue_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_revenue(revenue_id: int, current_user: models.User = Depends(auth.get_current_active_user), db: Session = Depends(get_db)):
    db_revenue = crud.delete_revenue(db, revenue_id)
    if not db_revenue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable.")
    return None


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/init-db")
def init_db():
    """Endpoint pour initialiser la base de données manuellement."""
    try:
        models.Base.metadata.create_all(bind=engine)
        db = next(get_db())
        init_admin_user(db)
        return {"message": "Base de données initialisée avec succès."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'initialisation: {str(e)}")
