from app import db

officer_case_assignments = db.Table(
    "officer_case_assignments",
    db.Column("officer_id", db.Integer, db.ForeignKey("land_officers.id"), primary_key=True),
    db.Column("case_id", db.Integer, db.ForeignKey("land_cases.id"), primary_key=True),
)
