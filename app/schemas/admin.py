from pydantic import BaseModel


class ActivityItem(BaseModel):
    type: str  # "post" | "proposal" | "vote"
    title: str
    user_name: str
    created_at: str


class AdminStatsOut(BaseModel):
    total_users: int
    total_posts: int
    total_proposals: int
    total_votes: int
    total_opportunities_claimed: int
    posts_by_type: dict[str, int]  # {"PROBLEM": n, "INITIATIVE": n, "VOLUNTEER": n}
    users_by_district: dict[str, int]  # {"Miraflores": n, ...}
    recent_activity: list[ActivityItem]
