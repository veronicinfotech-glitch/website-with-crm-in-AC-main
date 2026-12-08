#!/bin/bash
echo "=== Starting PHP Backend API Server on http://localhost:8000 ==="
# Stop any existing PHP process running on port 8000
fuser -k 8000/tcp 2>/dev/null || pkill -f "php -S localhost:8000" 2>/dev/null || true
sleep 1
cd "$(dirname "$0")/Backend"

PHP_BIN="/opt/lampp/bin/php"
if [ ! -x "$PHP_BIN" ]; then
    PHP_BIN="php"
fi

echo "Using PHP binary: $PHP_BIN"

# Check if MySQL is alive on 127.0.0.1:3306
MYSQLADMIN_BIN="/opt/lampp/bin/mysqladmin"
if [ ! -x "$MYSQLADMIN_BIN" ]; then
    MYSQLADMIN_BIN="mysqladmin"
fi

if ! $MYSQLADMIN_BIN -h 127.0.0.1 -u root ping >/dev/null 2>&1; then
    echo "Starting MySQL daemon..."
    if [ -x "/opt/lampp/sbin/mysqld" ]; then
        nohup /opt/lampp/sbin/mysqld --no-defaults --datadir=/home/vijay-odedra/.mysql_data --port=3306 --socket=/tmp/mysql.sock --bind-address=127.0.0.1 >/dev/null 2>&1 &
        sleep 2
    fi
fi

$PHP_BIN -S localhost:8000 index.php


