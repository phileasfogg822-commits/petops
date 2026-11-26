#!/usr/bin/env python3
"""
Generate bcrypt hashes for clinic passwords and create SQL restoration script.
This will restore all clinic databases with their original/new credentials.
"""

import bcrypt
import json
from pathlib import Path

# Plaintext credentials from clinic-admin-credentials.txt
credentials = {
    "clinic-001": ("admin@clinic-001", "password123"),  # We'll use original from backups
    "clinic-002": ("admin@clinic-002", "j1J8n7AOlgaDtfkm"),
    "clinic-003": ("admin@clinic-003", "PrBMz6Fk2eaOnc0J"),
    "clinic-004": ("admin@clinic-004", "aLePCtgf2lwbz4WG"),
    "clinic-005": ("admin@clinic-005", "HXfCMRD1Kd42bxyJ"),
    "clinic-006": ("admin@clinic-006", "hFAz5uS2kVvtTyxG"),
    "clinic-007": ("admin@clinic-007", "CWKRIM9jUzsci8Go"),
    "clinic-008": ("admin@clinic-008", "aH10omYXGBWA8CTq"),
    "clinic-009": ("admin@clinic-009", "iK3hnZd0alAU8Pp2"),
    "clinic-010": ("admin@clinic-010", "guXeINyzSGCVdirn"),
}

# ORIGINAL HASHES FROM BACKUPS (prefer these)
original_hashes = {
    "clinic-001": "$2b$10$B7GQTW2Gv.0MtwvdredxsemTrZuB6DZzca9uSBJh4h0t3wTxx1H2G",
    "clinic-002": "$2b$10$F7aVsf7WRPyEIc4v0l0Fuut4ffn127wEop.aB82QnvjM/GKqGH5NO",
    "clinic-003": "$2b$10$C1nejLsS3jccLYn77Bss9.2dIuMNA2zdr4OMbnbxMsY5dojvjV1Xy",
}

def generate_hash(password: str, rounds: int = 10) -> str:
    """Generate bcrypt hash for password."""
    salt = bcrypt.gensalt(rounds=rounds)
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

# Generate hashes for all clinics
print("=" * 60)
print("CLINIC CREDENTIALS WITH BCRYPT HASHES")
print("=" * 60)
print()

hashes = {}
sql_inserts = []

for clinic_id, (username, password) in credentials.items():
    if clinic_id in original_hashes:
        # Use original hash from backup
        password_hash = original_hashes[clinic_id]
        print(f"✓ {clinic_id} (from backup)")
    else:
        # Generate new hash
        password_hash = generate_hash(password)
        print(f"✓ {clinic_id} (generated)")
    
    hashes[clinic_id] = {
        "username": username,
        "password": password,  # Plaintext for reference
        "hash": password_hash
    }
    
    print(f"  Username: {username}")
    print(f"  Password: {password}")
    print(f"  Hash: {password_hash}")
    print()
    
    # Build SQL INSERT statement
    db_name = f"clinic_db_{clinic_id}"
    sql_insert = f"""
-- {clinic_id}
CREATE TABLE IF NOT EXISTS clinics (
    id character varying NOT NULL PRIMARY KEY,
    name text NOT NULL,
    username text NOT NULL UNIQUE,
    password text NOT NULL,
    email text,
    phone text,
    address text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO clinics (id, name, username, password, is_active, created_at, updated_at)
VALUES ('{clinic_id}', 'Clinic {clinic_id.split("-")[1]}', '{username}', '{password_hash}', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;
"""
    sql_inserts.append((db_name, sql_insert))

# Save credentials to JSON for reference
credentials_json = {clinic_id: {"username": data["username"], "hash": data["hash"]} 
                   for clinic_id, data in hashes.items()}

output_dir = Path("/opt/apps/restore-scripts")
output_dir.mkdir(exist_ok=True, parents=True)

# Save JSON reference
with open(output_dir / "clinic_credentials.json", "w") as f:
    json.dump(credentials_json, f, indent=2)
print(f"✅ Saved: {output_dir}/clinic_credentials.json")

# Save master SQL script
master_sql = "-- Restore all clinic databases with admin users\n\n"
for db_name, insert in sql_inserts:
    master_sql += f"\\connect {db_name}\n"
    master_sql += insert.strip() + "\n\n"

with open(output_dir / "restore_clinics.sql", "w") as f:
    f.write(master_sql)
print(f"✅ Saved: {output_dir}/restore_clinics.sql")

print()
print("=" * 60)
print("READY TO RESTORE ON VPS")
print("=" * 60)
print()
print("Run these commands on VPS:")
print()
print("1. Copy script to Docker container:")
print("   docker cp /opt/apps/restore-scripts/restore_clinics.sql clinic-companion-postgres:/tmp/")
print()
print("2. Execute in PostgreSQL:")
print("   docker exec clinic-companion-postgres psql -U AdminPetOps -f /tmp/restore_clinics.sql")
print()
print("Or use the simpler fix-clinic-auth.sh script")
print()
