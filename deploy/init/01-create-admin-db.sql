SELECT 'CREATE DATABASE admindb'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'admindb')\gexec