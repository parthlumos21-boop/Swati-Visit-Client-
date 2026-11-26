import sys
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

def setup_postgres_database(password="root", host="localhost", port=5432, user="postgres", dbname="swati_visitor"):
    print(f"Connecting to PostgreSQL server at {host}:{port} as user '{user}'...")
    try:
        con = psycopg2.connect(
            dbname="postgres",
            user=user,
            host=host,
            password=password,
            port=port
        )
        con.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = con.cursor()

        # Check if database exists
        cur.execute(f"SELECT 1 FROM pg_catalog.pg_database WHERE datname = '{dbname}';")
        exists = cur.fetchone()

        if not exists:
            cur.execute(f"CREATE DATABASE {dbname};")
            print(f"✓ Successfully created dedicated database: '{dbname}'!")
        else:
            print(f"✓ Database '{dbname}' already exists.")

        cur.close()
        con.close()
        return True
    except psycopg2.OperationalError as e:
        print(f"\n❌ Could not connect to PostgreSQL on port {port}.")
        print("Please ensure the PostgreSQL service is running:")
        print("  Option A: Open Start -> Services -> Start 'postgresql-x64-16'")
        print("  Option B: Open Command Prompt as Administrator -> Run: net start postgresql-x64-16")
        print(f"Details: {e}")
        return False

if __name__ == "__main__":
    pwd = sys.argv[1] if len(sys.argv) > 1 else input("Enter postgres password (default: postgres): ") or "postgres"
    success = setup_postgres_database(password=pwd)
    if success:
        print("\nNext step: Run Alembic migrations to create tables:")
        print("  python -m alembic upgrade head")
