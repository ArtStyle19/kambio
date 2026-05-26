from pydantic import BaseModel, EmailStr, Field


class RegisterPayload(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=64)
    name: str = Field(min_length=2, max_length=120)
    district: str = Field(min_length=2, max_length=80)


class LoginPayload(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class AuthOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserBasicOut"


from app.schemas.user import UserBasicOut  # noqa: E402

AuthOut.model_rebuild()
