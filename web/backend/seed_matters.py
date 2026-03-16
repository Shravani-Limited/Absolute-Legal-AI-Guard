from database import SessionLocal
import models

def seed():
    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(models.Matter).count() > 0:
            print("Matters already seeded.")
            return

        matters = [
            models.Matter(
                client_name="Network Rail",
                opposing_party="Southwest Trains",
                status="active",
                matter_type="Litigation",
                description="Dispute regarding track maintenance access charges."
            ),
            models.Matter(
                client_name="Starlink UK",
                opposing_party="UK Space Agency",
                status="active",
                matter_type="Regulatory",
                description="Licensing application for new orbital shells."
            ),
            models.Matter(
                client_name="TechCorp London",
                opposing_party="John Doe",
                status="closed",
                matter_type="Employment",
                description="Wrongful dismissal claim."
            )
        ]
        db.add_all(matters)
        db.commit()
        print(f"✅ Successfully seeded {len(matters)} matters.")
    except Exception as e:
        print(f"❌ Seeding failed: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
