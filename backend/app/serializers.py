from app import ma
from app.models import Citizen, LandCase, LandOfficer, User


class UserSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = User
        load_instance = True
        exclude = ("password_hash",)


class CitizenSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = Citizen
        load_instance = True


class LandOfficerSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = LandOfficer
        load_instance = True


class LandCaseSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = LandCase
        load_instance = True
        include_fk = True

    citizen = ma.Nested(CitizenSchema, only=("id", "full_name", "national_id"))
    assigned_officers = ma.Nested(LandOfficerSchema, many=True)


user_schema = UserSchema()
citizen_schema = CitizenSchema()
citizens_schema = CitizenSchema(many=True)
land_officer_schema = LandOfficerSchema()
land_officers_schema = LandOfficerSchema(many=True)
land_case_schema = LandCaseSchema()
land_cases_schema = LandCaseSchema(many=True)
