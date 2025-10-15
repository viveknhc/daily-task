from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Activity, DailyActivity


User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']
        read_only_fields = ['id']

    def create(self, validated_data):
        user = User(username=validated_data['username'], email=validated_data.get('email', ''))
        user.set_password(validated_data['password'])
        user.save()
        return user


class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = ['id', 'name', 'created_by']
        read_only_fields = ['id', 'created_by']


class DailyEntrySerializer(serializers.ModelSerializer):
    activity_name = serializers.CharField(source='activity.name', read_only=True)

    class Meta:
        model = DailyActivity
        fields = ['id', 'activity', 'activity_name', 'date', 'done']
        read_only_fields = ['id', 'date', 'activity']

