from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app import db
from app.models import LandOfficer
from app.serializers import land_officer_schema, land_officers_schema

land_officers_bp = Blueprint("land_officers", __name__)


@land_officers_bp.route("", methods=["GET"])
def list_land_officers():
    officers = LandOfficer.query.order_by(LandOfficer.full_name).all()
    return jsonify(land_officers_schema.dump(officers)), 200


@land_officers_bp.route("/<int:officer_id>", methods=["GET"])
def get_land_officer(officer_id):
    officer = LandOfficer.query.get_or_404(officer_id)
    return jsonify(land_officer_schema.dump(officer)), 200


@land_officers_bp.route("", methods=["POST"])
@jwt_required()
def create_land_officer():
    data = request.get_json() or {}
    full_name = (data.get("full_name") or "").strip()
    badge_number = (data.get("badge_number") or "").strip()

    if not full_name or not badge_number:
        return jsonify({"error": "full_name and badge_number are required"}), 400

    if LandOfficer.query.filter_by(badge_number=badge_number).first():
        return jsonify({"error": "badge_number already exists"}), 409

    officer = LandOfficer(
        full_name=full_name,
        badge_number=badge_number,
        department=(data.get("department") or "").strip() or None,
    )
    db.session.add(officer)
    db.session.commit()
    return jsonify(land_officer_schema.dump(officer)), 201


@land_officers_bp.route("/<int:officer_id>", methods=["PATCH"])
@jwt_required()
def update_land_officer(officer_id):
    officer = LandOfficer.query.get_or_404(officer_id)
    data = request.get_json() or {}

    if "full_name" in data:
        officer.full_name = data["full_name"].strip()
    if "badge_number" in data:
        badge = data["badge_number"].strip()
        existing = LandOfficer.query.filter_by(badge_number=badge).first()
        if existing and existing.id != officer.id:
            return jsonify({"error": "badge_number already in use"}), 409
        officer.badge_number = badge
    if "department" in data:
        officer.department = data["department"].strip() or None

    db.session.commit()
    return jsonify(land_officer_schema.dump(officer)), 200


@land_officers_bp.route("/<int:officer_id>", methods=["DELETE"])
@jwt_required()
def delete_land_officer(officer_id):
    officer = LandOfficer.query.get_or_404(officer_id)
    db.session.delete(officer)
    db.session.commit()
    return jsonify({"message": "land officer deleted"}), 200
