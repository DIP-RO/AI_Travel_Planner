from sqlalchemy import text

from app.db.database import engine

BOOKING_OPTIONAL_COLUMNS = {
    "return_date": "VARCHAR(20)",
    "pickup_city": "VARCHAR(80)",
    "transport_type": "VARCHAR(40)",
    "hotel_category": "VARCHAR(40)",
    "budget_range": "VARCHAR(60)",
    "payment_method": "VARCHAR(40)",
    "special_requests": "TEXT",
}


def run_demo_migrations() -> None:
    with engine.connect() as connection:
        existing_columns = {
            row[1] for row in connection.execute(text("PRAGMA table_info(booking_inquiries)")).fetchall()
        }

        for column_name, column_type in BOOKING_OPTIONAL_COLUMNS.items():
            if column_name not in existing_columns:
                connection.execute(text(f"ALTER TABLE booking_inquiries ADD COLUMN {column_name} {column_type}"))

        connection.commit()
