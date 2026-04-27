from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_socketio import SocketIO, emit, join_room, leave_room
from datetime import datetime, timedelta
import os
import json

app = Flask(__name__)
app.config['SECRET_KEY'] = 'murshid-secret-key-2024'
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///murshid.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'murshid-jwt-secret-2024'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")
jwt = JWTManager(app)
bcrypt = Bcrypt(app)
db = SQLAlchemy(app)

# Database Models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(200))
    phone = db.Column(db.String(20))
    current_mall = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    locations = db.relationship('UserLocation', backref='user', lazy=True, cascade='all, delete-orphan')
    pois = db.relationship('POI', backref='user', lazy=True, cascade='all, delete-orphan')

class Mall(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    name_ar = db.Column(db.String(200))
    city = db.Column(db.String(100))
    country = db.Column(db.String(100))
    total_area = db.Column(db.Float)
    floor_count = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    pois = db.relationship('POI', backref='mall', lazy=True, cascade='all, delete-orphan')
    geomagnetic_signatures = db.relationship('GeomagneticSignature', backref='mall', lazy=True, cascade='all, delete-orphan')

class POI(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    mall_id = db.Column(db.Integer, db.ForeignKey('mall.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)  # For crowd-sourced POIs
    name = db.Column(db.String(200), nullable=False)
    name_ar = db.Column(db.String(200))
    poi_type = db.Column(db.String(50))  # restroom, elevator, quiet, entrance, shop
    x_coordinate = db.Column(db.Float)
    y_coordinate = db.Column(db.Float)
    floor = db.Column(db.Integer, default=0)
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class GeomagneticSignature(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    mall_id = db.Column(db.Integer, db.ForeignKey('mall.id'), nullable=False)
    x_coordinate = db.Column(db.Float)
    y_coordinate = db.Column(db.Float)
    floor = db.Column(db.Integer, default=0)
    magnetic_x = db.Column(db.Float)
    magnetic_y = db.Column(db.Float)
    magnetic_z = db.Column(db.Float)
    wifi_rssi = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class UserLocation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    mall_id = db.Column(db.Integer, db.ForeignKey('mall.id'), nullable=True)
    x_coordinate = db.Column(db.Float)
    y_coordinate = db.Column(db.Float)
    floor = db.Column(db.Integer, default=0)
    magnetic_x = db.Column(db.Float)
    magnetic_y = db.Column(db.Float)
    magnetic_z = db.Column(db.Float)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

# Authentication Routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Username already exists'}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    user = User(
        username=data['username'],
        email=data['email'],
        full_name=data.get('full_name', ''),
        phone=data.get('phone', ''),
        password_hash=bcrypt.generate_password_hash(data['password']).decode('utf-8')
    )
    
    db.session.add(user)
    db.session.commit()
    
    access_token = create_access_token(identity=user.id)
    
    return jsonify({
        'message': 'User registered successfully',
        'access_token': access_token,
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'full_name': user.full_name
        }
    }), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    
    user = User.query.filter_by(username=data['username']).first()
    
    if not user or not bcrypt.check_password_hash(user.password_hash, data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    access_token = create_access_token(identity=user.id)
    
    return jsonify({
        'message': 'Login successful',
        'access_token': access_token,
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'full_name': user.full_name,
            'current_mall': user.current_mall
        }
    })

# Mall Routes
@app.route('/api/malls', methods=['GET'])
def get_malls():
    malls = Mall.query.all()
    
    return jsonify([{
        'id': m.id,
        'name': m.name,
        'name_ar': m.name_ar,
        'city': m.city,
        'country': m.country,
        'floor_count': m.floor_count
    } for m in malls])

@app.route('/api/malls', methods=['POST'])
@jwt_required()
def create_mall():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    mall = Mall(
        name=data['name'],
        name_ar=data.get('name_ar', ''),
        city=data.get('city', ''),
        country=data.get('country', ''),
        total_area=data.get('total_area'),
        floor_count=data.get('floor_count', 1)
    )
    
    db.session.add(mall)
    db.session.commit()
    
    return jsonify({
        'message': 'Mall created',
        'id': mall.id,
        'name': mall.name
    }), 201

# POI Routes
@app.route('/api/malls/<int:mall_id>/pois', methods=['GET'])
def get_pois(mall_id):
    pois = POI.query.filter_by(mall_id=mall_id, is_verified=True).all()
    
    return jsonify([{
        'id': p.id,
        'name': p.name,
        'name_ar': p.name_ar,
        'poi_type': p.poi_type,
        'x_coordinate': p.x_coordinate,
        'y_coordinate': p.y_coordinate,
        'floor': p.floor
    } for p in pois])

@app.route('/api/pois', methods=['POST'])
@jwt_required()
def create_poi():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    poi = POI(
        mall_id=data['mall_id'],
        user_id=user_id,
        name=data['name'],
        name_ar=data.get('name_ar', ''),
        poi_type=data['poi_type'],
        x_coordinate=data.get('x_coordinate'),
        y_coordinate=data.get('y_coordinate'),
        floor=data.get('floor', 0),
        is_verified=False  # Crowd-sourced POIs need verification
    )
    
    db.session.add(poi)
    db.session.commit()
    
    return jsonify({
        'message': 'POI created for verification',
        'id': poi.id
    }), 201

@app.route('/api/pois/<int:id>/verify', methods=['POST'])
@jwt_required()
def verify_poi(id):
    poi = POI.query.get_or_404(id)
    poi.is_verified = True
    db.session.commit()
    
    return jsonify({'message': 'POI verified'})

# Geomagnetic Data Routes
@app.route('/api/geomagnetic', methods=['POST'])
@jwt_required()
def record_geomagnetic():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    signature = GeomagneticSignature(
        mall_id=data['mall_id'],
        x_coordinate=data['x_coordinate'],
        y_coordinate=data['y_coordinate'],
        floor=data.get('floor', 0),
        magnetic_x=data.get('magnetic_x'),
        magnetic_y=data.get('magnetic_y'),
        magnetic_z=data.get('magnetic_z'),
        wifi_rssi=data.get('wifi_rssi')
    )
    
    db.session.add(signature)
    
    # Also record user location
    location = UserLocation(
        user_id=user_id,
        mall_id=data['mall_id'],
        x_coordinate=data['x_coordinate'],
        y_coordinate=data['y_coordinate'],
        floor=data.get('floor', 0),
        magnetic_x=data.get('magnetic_x'),
        magnetic_y=data.get('magnetic_y'),
        magnetic_z=data.get('magnetic_z')
    )
    
    db.session.add(location)
    db.session.commit()
    
    # Broadcast location update via WebSocket
    socketio.emit('location_update', {
        'user_id': user_id,
        'mall_id': data['mall_id'],
        'x_coordinate': data['x_coordinate'],
        'y_coordinate': data['y_coordinate'],
        'floor': data.get('floor', 0)
    }, room=f'mall_{data["mall_id"]}')
    
    return jsonify({
        'message': 'Geomagnetic data recorded',
        'id': signature.id
    }), 201

@app.route('/api/geomagnetic/<int:mall_id>', methods=['GET'])
def get_geomagnetic_data(mall_id):
    signatures = GeomagneticSignature.query.filter_by(mall_id=mall_id).order_by(GeomagneticSignature.created_at.desc()).limit(100).all()
    
    return jsonify([{
        'id': s.id,
        'x_coordinate': s.x_coordinate,
        'y_coordinate': s.y_coordinate,
        'floor': s.floor,
        'magnetic_x': s.magnetic_x,
        'magnetic_y': s.magnetic_y,
        'magnetic_z': s.magnetic_z,
        'wifi_rssi': s.wifi_rssi,
        'created_at': s.created_at.isoformat()
    } for s in signatures])

@app.route('/api/location/estimate', methods=['POST'])
@jwt_required()
def estimate_location():
    """
    Estimate user location based on geomagnetic signature
    This is a placeholder for ML-based positioning algorithm
    """
    data = request.get_json()
    
    # Placeholder: Simple nearest neighbor matching
    signatures = GeomagneticSignature.query.filter_by(mall_id=data['mall_id']).all()
    
    if not signatures:
        return jsonify({'error': 'No geomagnetic data available'}), 404
    
    # Find closest match (simplified algorithm)
    best_match = None
    min_distance = float('inf')
    
    for sig in signatures:
        # Calculate Euclidean distance in magnetic space
        dx = (sig.magnetic_x or 0) - (data.get('magnetic_x') or 0)
        dy = (sig.magnetic_y or 0) - (data.get('magnetic_y') or 0)
        dz = (sig.magnetic_z or 0) - (data.get('magnetic_z') or 0)
        distance = (dx**2 + dy**2 + dz**2)**0.5
        
        if distance < min_distance:
            min_distance = distance
            best_match = sig
    
    if best_match:
        return jsonify({
            'estimated_x': best_match.x_coordinate,
            'estimated_y': best_match.y_coordinate,
            'floor': best_match.floor,
            'confidence': max(0, 1 - min_distance / 100)
        })
    
    return jsonify({'error': 'Unable to estimate location'}), 400

# Real-time Positioning (WebSocket)
@socketio.on('connect')
def handle_connect():
    emit('connected', {'data': 'Connected to Murshid navigation system'})

@socketio.on('join_mall')
def handle_join_mall(data):
    mall_id = data.get('mall_id')
    if mall_id:
        join_room(f'mall_{mall_id}')
        emit('joined_mall', {'mall_id': mall_id})

@socketio.on('leave_mall')
def handle_leave_mall(data):
    mall_id = data.get('mall_id')
    if mall_id:
        leave_room(f'mall_{mall_id}')
        emit('left_mall', {'mall_id': mall_id})

@socketio.on('update_location')
def handle_update_location(data):
    """Real-time location updates"""
    emit('user_location_update', data, broadcast=True)

# User Profile Routes
@app.route('/api/user/profile', methods=['GET'])
@jwt_required()
def get_user_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    return jsonify({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'full_name': user.full_name,
        'phone': user.phone,
        'current_mall': user.current_mall
    })

@app.route('/api/user/profile', methods=['PUT'])
@jwt_required()
def update_user_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    data = request.get_json()
    
    if 'current_mall' in data:
        user.current_mall = data['current_mall']
    
    db.session.commit()
    
    return jsonify({'message': 'Profile updated'})

# Initialize default malls
def initialize_default_malls():
    if Mall.query.count() == 0:
        default_malls = [
            Mall(name='Dubai Mall', name_ar='دبي مول', city='Dubai', country='UAE', floor_count=3),
            Mall(name='The Avenues', name_ar='أفينيوز الكويت', city='Kuwait City', country='Kuwait', floor_count=2),
            Mall(name='Mall of Arabia', name_ar='مول العرب', city='Jeddah', country='Saudi Arabia', floor_count=3),
            Mall(name='Abdali Mall', name_ar='مول عبدالي', city='Amman', country='Jordan', floor_count=2)
        ]
        
        for mall in default_malls:
            db.session.add(mall)
        
        db.session.commit()

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        initialize_default_malls()
    socketio.run(app, debug=True, host='0.0.0.0', port=5009)
