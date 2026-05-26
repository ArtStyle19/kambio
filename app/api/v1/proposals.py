from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user, get_optional_user
from app.database.session import get_db
from app.models.user import User
from app.repositories import proposal_repo, reputation_repo
from app.schemas.post import CommentOut
from app.schemas.proposal import CommentCreate, OptionResult, ProposalCreate, ProposalOut, VoteCreate
from app.schemas.user import AuthorOut
from app.services import reputation_service, voting_service
from app.utils.pagination import Page

router = APIRouter()


def _build_proposal_out(
    db: Session,
    proposal,
    current_user: User | None = None,
) -> ProposalOut:
    now = datetime.utcnow()
    status = "OPEN" if proposal.deadline > now else "CLOSED"
    results = proposal_repo.results_for(db, proposal.id)
    total_votes = sum(r["votes"] for r in results)
    options = [OptionResult(**r) for r in results]
    my_vote_option_id = None
    if current_user:
        vote = proposal_repo.get_vote(db, current_user.id, proposal.id)
        if vote:
            my_vote_option_id = vote.option_id
    score = reputation_service.get_score(db, proposal.author_id)
    lv = reputation_service.level_for(score)
    author = proposal.author
    return ProposalOut(
        id=proposal.id,
        title=proposal.title,
        description=proposal.description,
        district=proposal.district,
        deadline=proposal.deadline,
        status=status,
        total_votes=total_votes,
        options=options,
        author=AuthorOut(
            id=author.id,
            name=author.name,
            avatar_url=author.avatar_url,
            reputation_points=score,
            level=lv["name"],
        ),
        my_vote_option_id=my_vote_option_id,
    )


@router.get("", response_model=Page[ProposalOut])
def list_proposals(
    district: str | None = Query(default=None),
    status: str | None = Query(default=None, pattern="^(OPEN|CLOSED)$"),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    open_only = None
    if status == "OPEN":
        open_only = True
    elif status == "CLOSED":
        open_only = False
    proposals, total = proposal_repo.list_proposals(db, district=district, open_only=open_only, page=page, size=size)
    items = [_build_proposal_out(db, p, current_user) for p in proposals]
    return Page(items=items, page=page, size=size, total=total)


@router.post("", response_model=ProposalOut, status_code=201)
def create_proposal(
    payload: ProposalCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    proposal = voting_service.create_proposal(db, author=user, payload=payload)
    return _build_proposal_out(db, proposal, user)


@router.get("/{proposal_id}", response_model=ProposalOut)
def get_proposal(
    proposal_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    from app.core.errors import NotFound
    proposal = proposal_repo.get_by_id(db, proposal_id)
    if not proposal:
        raise NotFound("Propuesta no encontrada")
    return _build_proposal_out(db, proposal, current_user)


@router.post("/{proposal_id}/vote", response_model=ProposalOut)
def vote(
    proposal_id: int,
    body: VoteCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    from app.core.errors import NotFound
    voting_service.cast_vote(db, user=user, proposal_id=proposal_id, option_id=body.option_id)
    proposal = proposal_repo.get_by_id(db, proposal_id)
    if not proposal:
        raise NotFound("Propuesta no encontrada")
    return _build_proposal_out(db, proposal, user)


@router.post("/{proposal_id}/comments", response_model=CommentOut, status_code=201)
def add_comment(
    proposal_id: int,
    body: CommentCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    comment = voting_service.add_comment(db, user=user, proposal_id=proposal_id, body=body.body)
    score = reputation_service.get_score(db, user.id)
    lv = reputation_service.level_for(score)
    return CommentOut(
        id=comment.id,
        body=comment.body,
        author=AuthorOut(
            id=user.id,
            name=user.name,
            avatar_url=user.avatar_url,
            reputation_points=score,
            level=lv["name"],
        ),
        created_at=comment.created_at,
    )
