from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field


class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=6)


class UserOut(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


class RevenueBase(BaseModel):
    date: date
    route: str = Field(..., max_length=150)
    vehicle: str = Field(..., max_length=80)
    ticket_type: str = Field(..., max_length=80)
    amount: float
    notes: Optional[str] = None


class RevenueCreate(RevenueBase):
    pass


class RevenueUpdate(BaseModel):
    date: Optional[date] = None
    route: Optional[str] = None
    vehicle: Optional[str] = None
    ticket_type: Optional[str] = None
    amount: Optional[float] = None
    notes: Optional[str] = None


class RevenueOut(RevenueBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
