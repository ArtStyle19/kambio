from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.user import AuthorOut


class ProposalCreate(BaseModel):
    title: str = Field(min_length=8, max_length=200)
    description: str = Field(min_length=10, max_length=2000)
    district: str = Field(min_length=2, max_length=80)
    deadline: datetime
    options: list[str] = Field(min_length=2, max_length=6)

    @field_validator("options")
    @classmethod
    def options_valid(cls, v: list[str]) -> list[str]:
        cleaned = [o.strip() for o in v if o.strip()]
        if len(cleaned) < 2:
            raise ValueError("Se necesitan al menos 2 opciones válidas")
        if len(cleaned) > 6:
            raise ValueError("Máximo 6 opciones")
        if len(cleaned) != len(set(cleaned)):
            raise ValueError("Las opciones deben ser únicas")
        return cleaned


class VoteCreate(BaseModel):
    option_id: int


class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=2000)


class OptionResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    text: str
    votes: int
    percentage: float


class ProposalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    district: str
    deadline: datetime
    status: str
    total_votes: int
    options: list[OptionResult]
    author: AuthorOut
    my_vote_option_id: int | None = None
