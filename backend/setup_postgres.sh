#!/usr/bin/env bash
# Cria o usuário e o banco de dados PostgreSQL local para o QualiHub
set -e

sudo -u postgres psql <<'SQL'
DO $$
BEGIN
   IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'qualihub') THEN
      CREATE ROLE qualihub LOGIN PASSWORD 'qualihub123';
   END IF;
END
$$;
SQL

sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname = 'qualihub'" | grep -q 1 \
  || sudo -u postgres createdb -O qualihub qualihub

echo "✅ PostgreSQL local configurado! Banco 'qualihub' pronto em localhost:5432."
