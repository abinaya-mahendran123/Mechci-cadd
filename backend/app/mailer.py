"""Email delivery for form submissions.

If SMTP_HOST is not configured, submissions are written to a local JSONL log
so the local development flow remains testable without a mail server.
"""
from __future__ import annotations

import json
import smtplib
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path

from .config import settings


def log_submission(kind: str, payload: dict) -> None:
    settings.SUBMISSIONS_LOG.parent.mkdir(parents=True, exist_ok=True)
    record = {"at": datetime.now(timezone.utc).isoformat(), "kind": kind, "data": payload}
    with settings.SUBMISSIONS_LOG.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(record, ensure_ascii=False, default=str) + "\n")


def send_mail(subject: str, body: str, reply_to: str | None = None, attachment: Path | None = None) -> bool:
    if not settings.SMTP_HOST:
        # Local fallback: keep the message in the log instead of dropping it.
        log_submission("email", {"subject": subject, "body": body, "reply_to": reply_to,
                                 "attachment": str(attachment) if attachment else None})
        return False

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = settings.MAIL_FROM
    msg["To"] = settings.MAIL_TO
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(body)

    if attachment and attachment.exists():
        data = attachment.read_bytes()
        msg.add_attachment(
            data,
            maintype="application",
            subtype="octet-stream",
            filename=attachment.name,
        )

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=30) as smtp:
        if settings.SMTP_USE_TLS:
            smtp.starttls()
        if settings.SMTP_USER and settings.SMTP_PASSWORD:
            smtp.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        smtp.send_message(msg)
    return True
