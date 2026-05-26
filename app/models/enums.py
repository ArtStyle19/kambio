from enum import Enum


class UserRole(str, Enum):
    USER = "USER"
    MODERATOR = "MODERATOR"


class PostType(str, Enum):
    PROBLEM = "PROBLEM"
    INITIATIVE = "INITIATIVE"
    VOLUNTEER = "VOLUNTEER"


class PostStatus(str, Enum):
    OPEN = "OPEN"
    IN_PROGRESS = "IN_PROGRESS"
    DONE = "DONE"


class ProposalStatus(str, Enum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"


class ReputationAction(str, Enum):
    CREATE_INITIATIVE = "CREATE_INITIATIVE"
    CREATE_PROBLEM = "CREATE_PROBLEM"
    JOIN_INITIATIVE = "JOIN_INITIATIVE"
    COMPLETE_ACTIVITY = "COMPLETE_ACTIVITY"
    RECEIVE_SUPPORT = "RECEIVE_SUPPORT"
    VOTE = "VOTE"
    COMMENT = "COMMENT"


class OpportunityType(str, Enum):
    CURSO = "CURSO"
    EVENTO = "EVENTO"
    BENEFICIO = "BENEFICIO"


class PartnerTier(str, Enum):
    BANK = "BANK"            # bancos / cajas / financieras
    EDUCATION = "EDUCATION"  # universidades, institutos
    NGO = "NGO"              # ONGs, fundaciones
    GOV = "GOV"              # gobierno, municipalidades
