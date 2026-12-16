from datetime import date, datetime
from zoneinfo import ZoneInfo

IST = ZoneInfo("Asia/Kolkata")


def utc_now() -> datetime:
    return datetime.now(tz=ZoneInfo("UTC"))


def ist_now() -> datetime:
    return datetime.now(tz=IST)


def ist_today() -> date:
    return ist_now().date()
