"""Seed database with sample users, citizens, land officers, and land cases."""

from datetime import datetime

from app import create_app, db
from app.models import Citizen, LandCase, LandOfficer, User

app = create_app()

SAMPLE_USERS = [
    {"username": "admin", "email": "admin@landregistry.gov", "password": "password123"},
]

SAMPLE_CITIZENS = [
    {
        "full_name": "Maria Santos",
        "national_id": "CID-10001",
        "phone": "555-0101",
        "address": "12 Oak Street",
    },
    {
        "full_name": "James Okonkwo",
        "national_id": "CID-10002",
        "phone": "555-0102",
        "address": "45 River Road",
    },
    {
        "full_name": "Elena Vasquez",
        "national_id": "CID-10003",
        "phone": "555-0103",
        "address": "8 Hill View",
    },
]

SAMPLE_OFFICERS = [
    {"full_name": "Officer Alan Reed", "badge_number": "LO-001", "department": "Disputes"},
    {"full_name": "Officer Priya Nair", "badge_number": "LO-002", "department": "Registry"},
    {"full_name": "Officer Tom Hughes", "badge_number": "LO-003", "department": "Survey"},
]

SAMPLE_CASES = [
    {
        "case_number": "LC-20260101-0001",
        "location": "Plot 14, Oak Street",
        "description": "Boundary dispute between adjacent plots.",
        "status": "open",
        "citizen_national_id": "CID-10001",
        "officer_badges": ["LO-001", "LO-003"],
    },
    {
        "case_number": "LC-20260101-0002",
        "location": "River Road Block B",
        "description": "Title transfer verification pending.",
        "status": "resolved",
        "citizen_national_id": "CID-10002",
        "officer_badges": ["LO-002"],
    },
    {
        "case_number": "LC-20260101-0003",
        "location": "Hill View Sector 2",
        "description": "Encroachment complaint filed.",
        "status": "open",
        "citizen_national_id": "CID-10003",
        "officer_badges": ["LO-001", "LO-002"],
    },
]


def seed():
    with app.app_context():
        db.drop_all()
        db.create_all()

        for entry in SAMPLE_USERS:
            user = User(username=entry["username"], email=entry["email"])
            user.set_password(entry["password"])
            db.session.add(user)

        citizens = {}
        for entry in SAMPLE_CITIZENS:
            citizen = Citizen(**entry)
            db.session.add(citizen)
            citizens[entry["national_id"]] = citizen

        db.session.flush()

        officers = {}
        for entry in SAMPLE_OFFICERS:
            officer = LandOfficer(**entry)
            db.session.add(officer)
            officers[entry["badge_number"]] = officer

        db.session.flush()

        for entry in SAMPLE_CASES:
            case = LandCase(
                case_number=entry["case_number"],
                location=entry["location"],
                description=entry["description"],
                status=entry["status"],
                citizen_id=citizens[entry["citizen_national_id"]].id,
                case_date=datetime.utcnow(),
            )
            case.assigned_officers = [
                officers[badge] for badge in entry["officer_badges"]
            ]
            db.session.add(case)

        db.session.commit()
        print("Database seeded successfully.")
        print("Login: admin@landregistry.gov / password123")


if __name__ == "__main__":
    seed()
