from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from pymongo.errors import DuplicateKeyError

auth_bp = Blueprint("auth", __name__)

def get_user_model():
    from app import db
    from models.user import UserModel
    return UserModel(db)

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    email = data.get("email", "").strip()
    password = data.get("password", "")
    name = data.get("name", "").strip()

    if not email or not password or not name:
        return jsonify({"error": "Email, password, and name are required"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    try:
        user_model = get_user_model()
        user_id = user_model.create_user(email, password, name)
        token = create_access_token(identity=user_id)

        user = user_model.find_by_id(user_id)
        return jsonify({
            "message": "User created successfully",
            "token": token,
            "user": user_model.to_dict(user)
        }), 201

    except DuplicateKeyError:
        return jsonify({"error": "Email already registered"}), 409


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user_model = get_user_model()
    user = user_model.find_by_email(email)

    if not user or not user_model.verify_password(user, password):
        return jsonify({"error": "Invalid email or password"}), 401

    token = create_access_token(identity=str(user["_id"]))
    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": user_model.to_dict(user)
    })


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()
    user_model = get_user_model()
    user = user_model.find_by_id(user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({"user": user_model.to_dict(user)})
