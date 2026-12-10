import smtplib
from email.message import EmailMessage
from flask import current_app

def send_security_alert(subject, body):
    cfg = current_app.config
    required = [cfg.get("MAIL_SERVER"), cfg.get("MAIL_USERNAME"), cfg.get("MAIL_PASSWORD"),
                cfg.get("MAIL_DEFAULT_SENDER"), cfg.get("ALERT_EMAIL")]
    if not all(required):
        return False
    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = cfg["MAIL_DEFAULT_SENDER"]
    message["To"] = cfg["ALERT_EMAIL"]
    message.set_content(body)
    try:
        with smtplib.SMTP(cfg["MAIL_SERVER"], cfg["MAIL_PORT"], timeout=10) as server:
            server.starttls()
            server.login(cfg["MAIL_USERNAME"], cfg["MAIL_PASSWORD"])
            server.send_message(message)
        return True
    except Exception:
        current_app.logger.exception("Could not send security alert")
        return False
