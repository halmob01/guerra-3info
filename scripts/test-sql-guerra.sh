#!/usr/bin/env bash
# Prova locale delle migrazioni di classe su PostgreSQL 16 (stub minimi di Supabase). Non tocca il database reale.
set -euo pipefail
cd "$(dirname "$0")/.."
DIR=$(mktemp -d /tmp/pgguerra.XXXX); chown postgres "$DIR"
su postgres -c "/usr/lib/postgresql/16/bin/initdb -D $DIR/data -A trust >/dev/null && /usr/lib/postgresql/16/bin/pg_ctl -D $DIR/data -o '-p 5498 -k $DIR' -l $DIR/log -w start >/dev/null"
trap 'su postgres -c "/usr/lib/postgresql/16/bin/pg_ctl -D $DIR/data -m fast stop >/dev/null"; rm -rf "$DIR"' EXIT
psql -h "$DIR" -p 5498 -U postgres -q -c 'create database t'
psql -h "$DIR" -p 5498 -U postgres -d t -q -f tests/sql/guerra-roster.sql 2>&1 | grep -E 'TUTTO OK|ERROR'
psql -h "$DIR" -p 5498 -U postgres -q -c 'create database r'
psql -h "$DIR" -p 5498 -U postgres -d r -q -f tests/sql/guerra-restart.sql 2>&1 | grep -E 'TUTTO OK|ERROR'
psql -h "$DIR" -p 5498 -U postgres -q -c 'create database s'
psql -h "$DIR" -p 5498 -U postgres -d s -q -f tests/sql/guerra-save.sql 2>&1 | grep -E 'TUTTO OK|ERROR'
psql -h "$DIR" -p 5498 -U postgres -q -c 'create database q'
psql -h "$DIR" -p 5498 -U postgres -d q -q -f tests/sql/guerra-percorso.sql 2>&1 | grep -E 'TUTTO OK|ERROR'
psql -h "$DIR" -p 5498 -U postgres -q -c 'create database l'
psql -h "$DIR" -p 5498 -U postgres -d l -q -f tests/sql/guerra-login.sql 2>&1 | grep -E 'TUTTO OK|ERROR'
psql -h "$DIR" -p 5498 -U postgres -q -c 'create database e'
psql -h "$DIR" -p 5498 -U postgres -d e -q -f tests/sql/guerra-no-expiry.sql 2>&1 | grep -E 'TUTTO OK|ERROR'
