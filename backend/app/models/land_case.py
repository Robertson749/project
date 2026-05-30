from datetime import datetime

from app import db
from app.models.associations import officer_case_assignments


class LandCase(db.Model):
    __tablename__ = "land_cases"

    id = db.Column(db.Integer, primary_key=True)
    case_number = db.Column(db.String(50), unique=True, nullable=False)
    location = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(20), default="open", nullable=False)
    case_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(
        db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    citizen_id = db.Column(db.Integer, db.ForeignKey("citizens.id"), nullable=False)

    citizen = db.relationship("Citizen", back_populates="land_cases")
    assigned_officers = db.relationship(
        "LandOfficer",
        secondary=officer_case_assignments,
        back_populates="assigned_cases",
    )
