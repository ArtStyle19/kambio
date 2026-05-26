from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import PostStatus, PostType
from app.schemas.user import AuthorOut


class CommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    body: str
    author: AuthorOut
    created_at: datetime


class PostOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    type: PostType
    title: str
    description: str
    image_url: str | None = None
    district: str
    location: str | None = None
    status: PostStatus
    support_count: int
    participant_count: int = 0
    created_at: datetime
    author: AuthorOut
    is_participant: bool = False
    has_supported: bool = False


class PostCreateForm(BaseModel):
    type: PostType
    title: str = Field(min_length=5, max_length=160)
    description: str = Field(min_length=10, max_length=5000)
    district: str = Field(min_length=2, max_length=80)
    location: str | None = Field(default=None, max_length=160)


class PostStatusUpdate(BaseModel):
    status: PostStatus


class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=2000)


class JoinOut(BaseModel):
    participant_count: int
    is_participant: bool


class SupportOut(BaseModel):
    support_count: int
    has_supported: bool
