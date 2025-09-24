"""
Cache management views
"""
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from .cache_utils import CacheManager
import logging

logger = logging.getLogger(__name__)


@require_http_methods(["GET"])
def cache_stats_view(request):
    """Get cache statistics"""
    try:
        stats = CacheManager.get_cache_stats()
        return JsonResponse({
            "status": "success",
            "cache_stats": stats
        })
    except Exception as e:
        logger.error(f"Error getting cache stats: {e}")
        return JsonResponse({
            "status": "error",
            "error": str(e)
        }, status=500)


@require_http_methods(["POST"])
@csrf_exempt
def clear_cache_view(request):
    """Clear all cache entries"""
    try:
        CacheManager.clear_all_cache()
        return JsonResponse({
            "status": "success",
            "message": "Cache cleared successfully"
        })
    except Exception as e:
        logger.error(f"Error clearing cache: {e}")
        return JsonResponse({
            "status": "error",
            "error": str(e)
        }, status=500)


@require_http_methods(["POST"])
@csrf_exempt
def invalidate_ticker_cache_view(request):
    """Invalidate cache for a specific ticker"""
    try:
        ticker = request.POST.get('ticker')
        if not ticker:
            return JsonResponse({
                "status": "error",
                "error": "Ticker parameter is required"
            }, status=400)
        
        CacheManager.invalidate_ticker_cache(ticker)
        return JsonResponse({
            "status": "success",
            "message": f"Cache invalidated for ticker: {ticker}"
        })
    except Exception as e:
        logger.error(f"Error invalidating cache for ticker: {e}")
        return JsonResponse({
            "status": "error",
            "error": str(e)
        }, status=500)
