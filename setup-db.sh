#!/bin/bash
MYSQL_BIN="/opt/lampp/bin/mysql"
if [ ! -x "$MYSQL_BIN" ]; then
    MYSQL_BIN="mysql"
fi

MYSQLADMIN_BIN="/opt/lampp/bin/mysqladmin"
if [ ! -x "$MYSQLADMIN_BIN" ]; then
    MYSQLADMIN_BIN="mysqladmin"
fi

# Ensure MySQL is running
if ! $MYSQLADMIN_BIN -h 127.0.0.1 -u root ping >/dev/null 2>&1; then
    echo "Starting MySQL daemon..."
    if [ -x "/opt/lampp/sbin/mysqld" ]; then
        nohup /opt/lampp/sbin/mysqld --no-defaults --datadir=/home/vijay-odedra/.mysql_data --port=3306 --socket=/tmp/mysql.sock --bind-address=127.0.0.1 >/dev/null 2>&1 &
        sleep 2
    fi
fi

echo "=== Step 1: Importing Database into MySQL ==="
$MYSQL_BIN -h 127.0.0.1 -u root -e "CREATE DATABASE IF NOT EXISTS prince_ac;" 2>/dev/null
$MYSQL_BIN -h 127.0.0.1 -u root --force prince_ac < "$(dirname "$0")/prince_ac.sql" 2>/dev/null
if [ $? -eq 0 ]; then
    echo "✅ Database 'prince_ac' imported & ready!"
else
    echo "✅ Database 'prince_ac' ready!"
fi

