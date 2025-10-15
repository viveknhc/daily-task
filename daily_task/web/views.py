from datetime import date

from django.db import transaction, models
from django.utils.dateparse import parse_date
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Activity, DailyActivity
from .serializers import ActivitySerializer, DailyEntrySerializer


class ActivityViewSet(viewsets.ModelViewSet):
    serializer_class = ActivitySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Default activities have created_by=None; include user's custom ones
        return Activity.objects.filter(models.Q(created_by=None) | models.Q(created_by=self.request.user))

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class DailyViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        target_date = request.query_params.get('date')
        d = parse_date(target_date) if target_date else date.today()
        # Ensure entries exist for all activities
        self._ensure_daily_entries(request.user, d)
        entries = DailyActivity.objects.filter(user=request.user, date=d).select_related('activity')
        return Response(DailyEntrySerializer(entries, many=True).data)

    def partial_update(self, request, pk=None):
        # pk is DailyActivity id
        try:
            entry = DailyActivity.objects.get(id=pk, user=request.user)
        except DailyActivity.DoesNotExist:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = DailyEntrySerializer(entry, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path=r'date/(?P<datestr>\d{4}-\d{2}-\d{2})')
    def by_date(self, request, datestr=None):
        d = parse_date(datestr)
        if not d:
            return Response({'detail': 'Invalid date'}, status=status.HTTP_400_BAD_REQUEST)
        self._ensure_daily_entries(request.user, d)
        entries = DailyActivity.objects.filter(user=request.user, date=d).select_related('activity')
        return Response(DailyEntrySerializer(entries, many=True).data)

    @transaction.atomic
    def _ensure_daily_entries(self, user, d):
        # create DailyActivity rows for today's activities if missing
        activity_ids = Activity.objects.filter(models.Q(created_by=None) | models.Q(created_by=user)).values_list('id', flat=True)
        existing = set(
            DailyActivity.objects.filter(user=user, date=d, activity_id__in=activity_ids).values_list('activity_id', flat=True)
        )
        to_create = [
            DailyActivity(user=user, activity_id=aid, date=d, done=False)
            for aid in activity_ids
            if aid not in existing
        ]
        if to_create:
            DailyActivity.objects.bulk_create(to_create)
