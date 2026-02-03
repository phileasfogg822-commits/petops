#!/usr/bin/env python3
"""
Provision multiple clinics with their own databases.
Usage: python provision-all-clinics.py [--num-clinics 10]
"""

import subprocess
import sys
import os
from pathlib import Path

def run_command(cmd, env=None):
    """Run a shell command and return output."""
    try:
        result = subprocess.run(
            cmd,
            shell=True,
            capture_output=True,
            text=True,
            env={**os.environ, **(env or {})}
        )
        return result.returncode == 0, result.stdout, result.stderr
    except Exception as e:
        return False, "", str(e)

def provision_clinic(clinic_num, db_host="localhost", db_port=5432, db_user="clinic_user", db_pass="clinic_pass"):
    """Provision a single clinic."""
    clinic_id = f"clinic-{clinic_num:03d}"
    clinic_name = f"Clinic {clinic_num}"
    db_name = f"clinic_db_{clinic_id}"
    
    print(f"\n{'='*60}")
    print(f"📋 Provisioning Clinic {clinic_num}: {clinic_id}")
    print(f"{'='*60}")
    
    env = {"PGPASSWORD": db_pass}
    
    # Step 1: Create database
    print(f"\n1️⃣  Creating database: {db_name}...", end=" ", flush=True)
    create_db_cmd = f'psql -h {db_host} -p {db_port} -U {db_user} -d postgres -c "CREATE DATABASE {db_name} OWNER {db_user};"'
    success, _, _ = run_command(create_db_cmd, env)
    if success:
        print("✓")
    else:
        print("(already exists)")
    
    # Step 2: Initialize schema
    print(f"2️⃣  Initializing schema in {db_name}...", end=" ", flush=True)
    init_schema_cmd = f'psql -h {db_host} -p {db_port} -U {db_user} -d {db_name} -f init.sql'
    success, stdout, stderr = run_command(init_schema_cmd, env)
    if success:
        print("✓")
    else:
        print(f"✗\n   Error: {stderr}")
        return False
    
    # Step 3: Register in tenants table
    print(f"3️⃣  Registering clinic in tenants table...", end=" ", flush=True)
    register_query = f"""INSERT INTO tenants (clinic_id, db_name, username) VALUES ('{clinic_id}', '{db_name}', 'admin@{clinic_id}') ON CONFLICT (clinic_id) DO NOTHING;"""
    register_cmd = f'psql -h {db_host} -p {db_port} -U {db_user} -d clinic_db -c "{register_query}"'
    success, _, stderr = run_command(register_cmd, env)
    if success:
        print("✓")
    else:
        print(f"✗\n   Error: {stderr}")
        return False
    
    # Step 4: Create clinic admin user
    print(f"4️⃣  Creating clinic admin user...", end=" ", flush=True)
    create_user_query = f"""INSERT INTO clinics (id, name, username, password, is_active) VALUES ('{clinic_id}', '{clinic_name}', 'admin@{clinic_id}', '\\$2b\\$10\\$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true) ON CONFLICT (id) DO NOTHING;"""
    create_user_cmd = f'psql -h {db_host} -p {db_port} -U {db_user} -d {db_name} -c "{create_user_query}"'
    success, _, stderr = run_command(create_user_cmd, env)
    if success:
        print("✓")
    else:
        print(f"✗\n   Error: {stderr}")
        return False
    
    print(f"\n✅ Clinic {clinic_num} provisioned successfully!")
    print(f"   Login username: admin@{clinic_id}")
    print(f"   Login password: password123 (placeholder)")
    
    return True

def main():
    import argparse
    
    parser = argparse.ArgumentParser(description="Provision multiple clinics with isolated databases")
    parser.add_argument("--num-clinics", type=int, default=10, help="Number of clinics to provision (default: 10)")
    parser.add_argument("--db-host", default="localhost", help="Database host (default: localhost)")
    parser.add_argument("--db-port", type=int, default=5432, help="Database port (default: 5432)")
    parser.add_argument("--db-user", default="clinic_user", help="Database user (default: clinic_user)")
    parser.add_argument("--db-pass", default="clinic_pass", help="Database password (default: clinic_pass)")
    parser.add_argument("--start-from", type=int, default=1, help="Start clinic number (default: 1)")
    
    args = parser.parse_args()
    
    print("\n" + "="*60)
    print("🏥 CLINIC COMPANION - MULTI-CLINIC PROVISIONING")
    print("="*60)
    print(f"Provisioning {args.num_clinics} clinics...")
    print(f"Database: {args.db_host}:{args.db_port}")
    
    # Check if init.sql exists
    if not Path("init.sql").exists():
        print("\n❌ Error: init.sql not found in current directory")
        print(f"   Current directory: {os.getcwd()}")
        print(f"   Please run this script from the Clinic-Companion root directory")
        sys.exit(1)
    
    successful = 0
    failed = 0
    
    for i in range(args.start_from, args.start_from + args.num_clinics):
        if provision_clinic(i, args.db_host, args.db_port, args.db_user, args.db_pass):
            successful += 1
        else:
            failed += 1
    
    # Summary
    print("\n" + "="*60)
    print("📊 PROVISIONING SUMMARY")
    print("="*60)
    print(f"✅ Successful: {successful}")
    print(f"❌ Failed: {failed}")
    print(f"📈 Total: {successful + failed}")
    
    if failed == 0:
        print("\n🎉 All clinics provisioned successfully!")
        print("\n📝 Connection String Template:")
        print("   postgresql://clinic_user:clinic_pass@localhost:5432/clinic_db_clinic-00X")
        print("\n🔍 Verify all tenants:")
        print("   psql -U clinic_user -d clinic_db -c 'SELECT * FROM tenants;'")
    else:
        print(f"\n⚠️  {failed} clinic(s) failed to provision. Check errors above.")
        sys.exit(1)

if __name__ == "__main__":
    main()
