from django.db import models
from django.contrib.auth import get_user_model


User = get_user_model()


class Activity(models.Model):
    name = models.CharField(max_length=100)
    created_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name='activities_created',
    )

    class Meta:
        unique_together = ('name', 'created_by')
        ordering = ['name']

    def __str__(self) -> str:
        return self.name


class DailyActivity(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='daily_activities')
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE, related_name='daily_entries')
    date = models.DateField()
    done = models.BooleanField(default=False)

    class Meta:
        unique_together = ('user', 'activity', 'date')
        ordering = ['-date']

    def __str__(self) -> str:
        return f"{self.user} - {self.activity} on {self.date}: {'done' if self.done else 'not done'}"

# Create your models here.
