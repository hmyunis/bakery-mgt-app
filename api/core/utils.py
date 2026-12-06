import os
import sys
import uuid
from datetime import datetime, time
from io import BytesIO

from django.core.files.uploadedfile import InMemoryUploadedFile
from django.utils import timezone
from django.utils.dateparse import parse_date, parse_datetime
from PIL import Image


def local_date_range(start_date, end_date=None):
    """Return an inclusive aware (start_dt, end_dt) tuple in the active timezone.

    Filtering DateTimeFields with __range=local_date_range(...) avoids DB-level
    timezone conversion (e.g. MySQL CONVERT_TZ returning NULL when tz tables
    are absent) that breaks __date / __date__range lookups under USE_TZ=True.
    """
    if end_date is None:
        end_date = start_date
    tz = timezone.get_current_timezone()
    start_dt = timezone.make_aware(datetime.combine(start_date, time.min), tz)
    end_dt = timezone.make_aware(datetime.combine(end_date, time.max), tz)
    return start_dt, end_dt


def parse_local_date_bound(value, *, end_of_day=False):
    """Parse a YYYY-MM-DD or ISO datetime string into an aware datetime."""
    if not value:
        return None
    tz = timezone.get_current_timezone()
    dt = parse_datetime(value)
    if dt is not None:
        return timezone.make_aware(dt, tz) if timezone.is_naive(dt) else dt
    d = parse_date(value)
    if d is None:
        return None
    boundary = time.max if end_of_day else time.min
    return timezone.make_aware(datetime.combine(d, boundary), tz)


def filter_datetime_range(queryset, field_name, start_raw=None, end_raw=None):
    """Filter a DateTimeField by optional start/end date or datetime strings."""
    start_dt = parse_local_date_bound(start_raw, end_of_day=False)
    if start_dt is not None:
        queryset = queryset.filter(**{f"{field_name}__gte": start_dt})
    end_dt = parse_local_date_bound(end_raw, end_of_day=True)
    if end_dt is not None:
        queryset = queryset.filter(**{f"{field_name}__lte": end_dt})
    return queryset


def get_upload_path(instance, filename):
    """Generates a unique path for file uploads: uploads/modelname/uuid.ext"""
    ext = filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return os.path.join("uploads", instance.__class__.__name__.lower(), filename)


def compress_image(image_field):
    """Compresses an image to 75% quality if it is an image file."""
    if not image_field:
        return
    try:
        img = Image.open(image_field)

        # Convert RGBA to RGB if strictly saving as JPEG, otherwise keep format
        if img.mode == "RGBA":
            img = img.convert("RGB")
            output_format = "JPEG"
        else:
            output_format = img.format if img.format else "JPEG"
        output = BytesIO()
        img.save(output, format=output_format, quality=75, optimize=True)
        output.seek(0)
        # Replace the image content with compressed content
        image_field.file = InMemoryUploadedFile(
            output,
            "ImageField",
            "%s.%s" % (image_field.name.split(".")[0], output_format.lower()),
            "image/%s" % output_format.lower(),
            sys.getsizeof(output),
            None,
        )
    except Exception:
        # If it's not an image or error occurs, skip compression
        pass
