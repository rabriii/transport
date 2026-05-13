from sqlalchemy.orm import Session
from datetime import date

from . import models, schemas, auth


# Utilisateurs

def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()


def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()


def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(
        username=user.username,
        full_name=user.full_name,
        hashed_password=hashed_password,
        is_active=True,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def authenticate_user(db: Session, username: str, password: str):
    user = get_user_by_username(db, username)
    if not user:
        return None
    if not auth.verify_password(password, user.hashed_password):
        return None
    return user


# Revenus

def create_revenue(db: Session, revenue: schemas.RevenueCreate):
    db_revenue = models.Revenue(
        date=revenue.date,
        route=revenue.route,
        vehicle=revenue.vehicle,
        ticket_type=revenue.ticket_type,
        amount=revenue.amount,
        notes=revenue.notes,
    )
    db.add(db_revenue)
    db.commit()
    db.refresh(db_revenue)
    return db_revenue


def get_revenue(db: Session, revenue_id: int):
    return db.query(models.Revenue).filter(models.Revenue.id == revenue_id).first()


def get_revenues(db: Session, skip: int = 0, limit: int = 100, route: str | None = None):
    query = db.query(models.Revenue)
    if route:
        query = query.filter(models.Revenue.route.ilike(f"%{route}%"))
    return query.order_by(models.Revenue.date.desc()).offset(skip).limit(limit).all()


def update_revenue(db: Session, revenue_id: int, revenue: schemas.RevenueUpdate):
    db_revenue = get_revenue(db, revenue_id)
    if not db_revenue:
        return None
    for field, value in revenue.dict(exclude_unset=True).items():
        setattr(db_revenue, field, value)
    db.commit()
    db.refresh(db_revenue)
    return db_revenue


def delete_revenue(db: Session, revenue_id: int):
    db_revenue = get_revenue(db, revenue_id)
    if not db_revenue:
        return None
    db.delete(db_revenue)
    db.commit()
    return db_revenue
