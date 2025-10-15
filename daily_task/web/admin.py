from django.contrib import admin
from .models import Activity, DailyActivity


@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'created_by')
    search_fields = ('name',)
    list_filter = ('created_by',)


@admin.register(DailyActivity)
class DailyActivityAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'activity', 'date', 'done')
    list_filter = ('date', 'done', 'activity')
    search_fields = ('user__username', 'activity__name')
