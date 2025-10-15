from django.db import transaction


def seed_default_activities(sender, **kwargs):
    from .models import Activity
    defaults = ["Exercise", "Reading", "Work", "Meditation", "Sleep"]
    with transaction.atomic():
        for name in defaults:
            Activity.objects.get_or_create(name=name, created_by=None)

