from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app import db
from app.models import Citizen
from app.serializers import citizen_schema, citizens_schema

citizens_bp = Blueprint("citizens", __name__)


@citizens_bp.route("", methods=["GET"])
def list_citizens():
    citizens = Citizen.query.order_by(Citizen.full_name).all()
    return jsonify(citizens_schema.dump(citizens)), 200


@citizens_bp.route("/<int:citizen_id>", methods=["GET"])
def get_citizen(citizen_id):
    citizen = Citizen.query.get_or_404(citizen_id)
    return jsonify(citizen_schema.dump(citizen)), 200


@citizens_bp.route("", methods=["POST"])
@jwt_required()
def create_citizen():
    data = request.get_json() or {}
    full_name = (data.get("full_name") or "").strip()
    national_id = (data.get("national_id") or "").strip()

    if not full_name or not national_id:
        return jsonify({"error": "full_name and national_id are required"}), 400

    if Citizen.query.filter_by(national_id=national_id).first():
        return jsonify({"error": "citizen with this national_id already exists"}), 409

    citizen = Citizen(
        full_name=full_name,
        national_id=national_id,
        phone=(data.get("phone") or "").strip() or None,
        address=(data.get("address") or "").strip() or None,
    )
    db.session.add(citizen)
    db.session.commit()
    return jsonify(citizen_schema.dump(citizen)), 201


@citizens_bp.route("/<int:citizen_id>", methods=["PATCH"])
@jwt_required()
def update_citizen(citizen_id):
    citizen = Citizen.query.get_or_404(citizen_id)
    data = request.get_json() or {}

    if "full_name" in data:
        citizen.full_name = data["full_name"].strip()
    if "national_id" in data:
        new_id = data["national_id"].strip()
        existing = Citizen.query.filter_by(national_id=new_id).first()
        if existing and existing.id != citizen.id:
            return jsonify({"error": "national_id already in use"}), 409
        citizen.national_id = new_id
    if "phone" in data:
        citizen.phone = data["phone"].strip() or None
    if "address" in data:
        citizen.address = data["address"].strip() or None

    db.session.commit()
    return jsonify(citizen_schema.dump(citizen)), 200


@citizens_bp.route("/<int:citizen_id>", methods=["DELETE"])
@jwt_required()
def delete_citizen(citizen_id):
    citizen = Citizen.query.get_or_404(citizen_id)
    db.session.delete(citizen)
    db.session.commit()
    return jsonify({"message": "citizen and related land cases deleted"}), 200
