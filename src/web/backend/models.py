from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True) # UUID from Auth Provider or generated
    email = Column(String, unique=True, index=True)
    name = Column(String)
    role = Column(String, default="user") # 'user', 'admin'
    created_at = Column(DateTime, default=datetime.utcnow)
    
    subscription = relationship("Subscription", back_populates="user", uselist=False)
    audit_logs = relationship("AuditLog", back_populates="user")
    interactions = relationship("Interaction", back_populates="user")

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    prompt = Column(String)
    response = Column(String)
    feedback = Column(Integer, nullable=True) # 1 for positive, -1 for negative
    correction = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="interactions")

class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"))
    plan = Column(String) # 'free', 'pro', 'enterprise'
    status = Column(String, default="active") # 'active', 'cancelled'
    amount = Column(Float, default=0.0)
    currency = Column(String, default="GBP")
    current_period_end = Column(DateTime)
    
    user = relationship("User", back_populates="subscription")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"))
    action = Column(String) # 'scan_text', 'generate_policy', 'login'
    details = Column(String) # JSON string or summary
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="audit_logs")

class Matter(Base):
    __tablename__ = "matters"

    id = Column(Integer, primary_key=True, index=True)
    client_name = Column(String, index=True)
    opposing_party = Column(String, index=True)
    status = Column(String, default="active") # 'active', 'closed', 'conflict_identified'
    matter_type = Column(String) # 'Litigation', 'M&A', 'Consultation'
    description = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
