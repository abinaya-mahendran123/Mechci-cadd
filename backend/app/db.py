"""Read-only access to the existing WordPress database."""
from __future__ import annotations

from contextlib import contextmanager
from typing import Any, Iterator

import pymysql
import pymysql.cursors

from .config import settings


@contextmanager
def connection() -> Iterator[pymysql.connections.Connection]:
    conn = pymysql.connect(
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        user=settings.DB_USER,
        password=settings.DB_PASSWORD,
        database=settings.DB_NAME,
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True,
    )
    try:
        yield conn
    finally:
        conn.close()


def query(sql: str, params: tuple | list | None = None) -> list[dict[str, Any]]:
    with connection() as conn:
        with conn.cursor() as cursor:
            cursor.execute(sql, params or ())
            return list(cursor.fetchall())


def one(sql: str, params: tuple | list | None = None) -> dict[str, Any] | None:
    rows = query(sql, params)
    return rows[0] if rows else None


# Table names (prefix is configurable).
def t(name: str) -> str:
    return f"`{settings.DB_PREFIX}{name}`"
