from datetime import datetime

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app import db
from app.models import Citizen, LandCase, LandOfficer
from app.serializers import land_case_schema, land_cases_schema

land_cases_bp = Blueprint("land_cases", __name__)


def _generate_case_number():
    count = LandCase.query.count() + 1
    return f"LC-{datetime.utcnow().strftime('%Y%m%d')}-{count:04d}"


def _apply_filters(query):
    status = (request.args.get("status") or "").strip().lower()
    location = (request.args.get("location") or "").strip()
    citizen_id = request.args.get("citizen_id")

    if status in ("open", "resolved"):
        query = query.filter(LandCase.status == status)
    if location:
        query = query.filter(LandCase.location.ilike(f"%{location}%"))
    if citizen_id:
        query = query.filter(LandCase.citizen_id == int(citizen_id))

    return query


@land_cases_bp.route("", methods=["GET"])
def list_land_cases():
    query = LandCase.query.order_by(LandCase.case_date.desc())
    cases = _apply_filters(query).all()
    return jsonify(land_cases_schema.dump(cases)), 200


@land_cases_bp.route("/<int:case_id>", methods=["GET"])
def get_land_case(case_id):
    case = LandCase.query.get_or_404(case_id)
    return jsonify(land_case_schema.dump(case)), 200


@land_cases_bp.route("/citizen/<int:citizen_id>", methods=["GET"])
def cases_by_citizen(citizen_id):
    Citizen.query.get_or_404(citizen_id)
    query = LandCase.query.filter_by(citizen_id=citizen_id).order_by(
        LandCase.case_date.desc()
    )
    cases = _apply_filters(query).all()
    return jsonify(land_cases_schema.dump(cases)), 200


@land_cases_bp.route("", methods=["POST"])
@jwt_required()
def create_land_case():
    data = request.get_json() or {}
    location = (data.get("location") or "").strip()
    citizen_id = data.get("citizen_id")

    if not location or not citizen_id:
        return jsonify({"error": "location and citizen_id are required"}), 400

    Citizen.query.get_or_404(citizen_id)

    case = LandCase(
        case_number=_generate_case_number(),
        location=location,
        description=(data.get("description") or "").strip() or None,
        status=(data.get("status") or "open").strip().lower(),
        citizen_id=citizen_id,
        case_date=datetime.utcnow(),
    )

    officer_ids = data.get("officer_ids") or []
    if officer_ids:
        officers = LandOfficer.query.filter(LandOfficer.id.in_(officer_ids)).all()
        case.assigned_officers = officers

    db.session.add(case)
    db.session.commit()
    return jsonify(land_case_schema.dump(case)), 201


@land_cases_bp.route("/<int:case_id>", methods=["PATCH"])
@jwt_required()
def update_land_case(case_id):
    case = LandCase.query.get_or_404(case_id)
    data = request.get_json() or {}

    if "location" in data:
        case.location = data["location"].strip()
    if "description" in data:
        case.description = data["description"].strip() or None
    if "status" in data:
        status = data["status"].strip().lower()
        if status in ("open", "resolved"):
            case.status = status
    if "citizen_id" in data:
        Citizen.query.get_or_404(data["citizen_id"])
        case.citizen_id = data["citizen_id"]
    if "officer_ids" in data:
        officers = LandOfficer.query.filter(
            LandOfficer.id.in_(data["officer_ids"])
        ).all()
        case.assigned_officers = officers

    db.session.commit()
    return jsonify(land_case_schema.dump(case)), 200


@land_cases_bp.route("/<int:case_id>", methods=["DELETE"])
@jwt_required()
def delete_land_case(case_id):
    case = LandCase.query.get_or_404(case_id)
    db.session.delete(case)
    db.session.commit()
    return jsonify({"message": "land case deleted"}), 200


@land_cases_bp.route("/<int:case_id>/officers/<int:officer_id>", methods=["POST"])
@jwt_required()
def assign_officer(case_id, officer_id):
    case = LandCase.query.get_or_404(case_id)
    officer = LandOfficer.query.get_or_404(officer_id)

    if officer not in case.assigned_officers:
        case.assigned_officers.append(officer)
        db.session.commit()

    return jsonify(land_case_schema.dump(case)), 200


@land_cases_bp.route("/<int:case_id>/officers/<int:officer_id>", methods=["DELETE"])
@jwt_required()
def unassign_officer(case_id, officer_id):
    case = LandCase.query.get_or_404(case_id)
    officer = LandOfficer.query.get_or_404(officer_id)

    if officer in case.assigned_officers:
        case.assigned_officers.remove(officer)
        db.session.commit()

    return jsonify({"message": "officer unassigned"}), 200
