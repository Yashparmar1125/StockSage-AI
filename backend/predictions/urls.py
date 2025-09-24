# stock_predictor/urls.py
from django.urls import path
from . import views
from . import cache_views

urlpatterns = [
    path('', views.stock_prediction_view, name='stock_prediction'),
    path('cache/stats/', cache_views.cache_stats_view, name='cache_stats'),
    path('cache/clear/', cache_views.clear_cache_view, name='clear_cache'),
    path('cache/invalidate/', cache_views.invalidate_ticker_cache_view, name='invalidate_ticker_cache'),
]
