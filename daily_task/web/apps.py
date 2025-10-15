from django.apps import AppConfig


class WebConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'web'

    def ready(self):
        # Seed default activities after migrations
        from django.db.models.signals import post_migrate
        from .signals import seed_default_activities
        post_migrate.connect(seed_default_activities, sender=self)
