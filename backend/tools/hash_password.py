"""Generate a password hash for the FastAPI admin area.

Usage: python tools/hash_password.py <password>
Then put the output in backend/.env as ADMIN_PASSWORD_HASH=...
"""
from __future__ import annotations

import hashlib
import secrets
import sys


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 200_000)
    return f"{salt}${digest.hex()}"


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python tools/hash_password.py <password>")
    print(hash_password(sys.argv[1]))
