from app import db
from app.models.associations import officer_case_assignments


class LandOfficer(db.Model):
    __tablename__ = "land_officers"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    badge_number = db.Column(db.String(40), unique=True, nullable=False)
    department = db.Column(db.String(100), nullable=True)

    assigned_cases = db.relationship(
        "LandCase",
        secondary=officer_case_assignments,
        back_populates="assigned_officers",
    )
