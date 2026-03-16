
from database import SessionLocal
import models

db = SessionLocal()
user = db.query(models.User).filter(models.User.email == "admin@aegislegal.ai").first()
print(f"User in database: {user}")
if user:
    print(f"Details: {user.id}, {user.email}, {user.role}")

all_users = db.query(models.User).all()
print(f"Total users: {len(all_users)}")
for u in all_users:
    print(f"User: {u.email}")
db.close()
