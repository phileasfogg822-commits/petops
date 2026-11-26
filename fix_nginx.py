#!/usr/bin/env python3
import subprocess
import sys

def run_remote(host, cmd):
    """Execute command on remote host via SSH"""
    result = subprocess.run(
        ["ssh", "-o", "StrictHostKeyChecking=no", f"root@{host}", cmd],
        capture_output=True,
        text=True
    )
    return result.stdout, result.stderr, result.returncode

def main():
    host = "72.61.115.120"
    
    print("[1/4] Verifying nginx.conf file...")
    stdout, stderr, code = run_remote(host, "file /opt/apps/app1/nginx.conf")
    print(stdout if stdout else stderr)
    
    print("[2/4] Restarting nginx container...")
    stdout, stderr, code = run_remote(host, "docker restart clinic-companion-nginx")
    print(stdout if stdout else stderr)
    
    print("[3/4] Waiting for nginx to be ready...")
    run_remote(host, "sleep 3")
    
    print("[4/4] Testing HTTP access...")
    stdout, stderr, code = run_remote(host, "curl -s -I http://127.0.0.1/ | head -5")
    print(stdout if stdout else stderr)
    
    print("\n[LOGS] Last 10 lines of nginx error log:")
    stdout, stderr, code = run_remote(host, "docker logs clinic-companion-nginx 2>&1 | tail -10")
    print(stdout if stdout else stderr)

if __name__ == "__main__":
    main()
