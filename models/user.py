from datetime import datetime
from bson import ObjectId
import bcrypt

class UserModel:
    def __init__(self, db):
        self.collection = db.users
        self.collection.create_index("email", unique=True)

    def create_user(self, email, password, name):
        password_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt())
        user = {
            "email": email.lower().strip(),
            "password_hash": password_hash,
            "name": name.strip(),
            "created_at": datetime.utcnow()
        }
        result = self.collection.insert_one(user)
        return str(result.inserted_id)

    def find_by_email(self, email):
        return self.collection.find_one({"email": email.lower().strip()})

    def find_by_id(self, user_id):
        return self.collection.find_one({"_id": ObjectId(user_id)})

    def verify_password(self, user, password):
        return bcrypt.checkpw(password.encode(), user["password_hash"])

    def to_dict(self, user):
        return {
            "id": str(user["_id"]),
            "email": user["email"],
            "name": user["name"],
            "created_at": user["created_at"].isoformat()
        }


class PulseReadingModel:
    def __init__(self, db):
        self.collection = db.pulse_readings
        self.collection.create_index([("user_id", 1), ("timestamp", -1)])

    def create_reading(self, user_id, bpm, confidence, quality, samples=0):
        reading = {
            "user_id": ObjectId(user_id),
            "bpm": bpm,
            "confidence": confidence,
            "quality": quality,
            "samples": samples,
            "method": "vPPG-CHROM",
            "timestamp": datetime.utcnow()
        }
        result = self.collection.insert_one(reading)
        return str(result.inserted_id)

    def get_history(self, user_id, page=1, limit=20):
        skip = (page - 1) * limit
        cursor = self.collection.find(
            {"user_id": ObjectId(user_id)}
        ).sort("timestamp", -1).skip(skip).limit(limit)

        total = self.collection.count_documents({"user_id": ObjectId(user_id)})
        readings = [self.to_dict(r) for r in cursor]

        return {
            "readings": readings,
            "total": total,
            "page": page,
            "pages": (total + limit - 1) // limit
        }

    def get_analytics(self, user_id, days=7):
        from datetime import timedelta
        cutoff = datetime.utcnow() - timedelta(days=days)

        pipeline = [
            {"$match": {
                "user_id": ObjectId(user_id),
                "timestamp": {"$gte": cutoff}
            }},
            {"$group": {
                "_id": None,
                "avg_bpm": {"$avg": "$bpm"},
                "min_bpm": {"$min": "$bpm"},
                "max_bpm": {"$max": "$bpm"},
                "total_readings": {"$sum": 1},
                "avg_confidence": {"$avg": "$confidence"}
            }}
        ]

        result = list(self.collection.aggregate(pipeline))
        if not result:
            return {
                "avg_bpm": 0, "min_bpm": 0, "max_bpm": 0,
                "total_readings": 0, "avg_confidence": 0
            }

        stats = result[0]
        del stats["_id"]
        stats["avg_bpm"] = round(stats["avg_bpm"] or 0, 1)
        stats["avg_confidence"] = round(stats["avg_confidence"] or 0, 2)
        return stats

    def get_chart_data(self, user_id, days=7):
        from datetime import timedelta
        cutoff = datetime.utcnow() - timedelta(days=days)

        cursor = self.collection.find(
            {"user_id": ObjectId(user_id), "timestamp": {"$gte": cutoff}}
        ).sort("timestamp", 1)

        return [
            {
                "timestamp": r["timestamp"].isoformat(),
                "bpm": r["bpm"],
                "confidence": r["confidence"]
            }
            for r in cursor
        ]

    def delete_reading(self, user_id, reading_id):
        result = self.collection.delete_one({
            "_id": ObjectId(reading_id),
            "user_id": ObjectId(user_id)
        })
        return result.deleted_count > 0

    def to_dict(self, reading):
        return {
            "id": str(reading["_id"]),
            "bpm": reading["bpm"],
            "confidence": reading["confidence"],
            "quality": reading["quality"],
            "samples": reading.get("samples", 0),
            "method": reading.get("method", "vPPG-CHROM"),
            "timestamp": reading["timestamp"].isoformat()
        }
