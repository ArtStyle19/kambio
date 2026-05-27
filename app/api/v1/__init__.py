from fastapi import APIRouter

from app.api.v1 import admin, auth, opportunities, partners, posts, proposals, reputation

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(posts.router, prefix="/posts", tags=["posts"])
api_router.include_router(reputation.router, prefix="/reputation", tags=["reputation"])
api_router.include_router(proposals.router, prefix="/proposals", tags=["proposals"])
api_router.include_router(opportunities.router, prefix="/opportunities", tags=["opportunities"])
api_router.include_router(partners.router, prefix="/external", tags=["external"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
