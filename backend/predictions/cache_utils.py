"""
Caching utilities for stock predictions - Using in-memory cache
"""
import hashlib
import json
import time
from functools import wraps
from django.core.cache import cache
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

# Simple in-memory cache as fallback
_memory_cache = {}
_cache_timestamps = {}


def _get_from_cache(cache_key):
    """Get value from cache with fallback to memory cache"""
    # Try Django cache first
    result = cache.get(cache_key)
    if result is not None:
        return result
    
    # Fallback to memory cache
    if cache_key in _memory_cache:
        # Check if not expired
        if time.time() - _cache_timestamps.get(cache_key, 0) < 300:  # 5 minutes default
            return _memory_cache[cache_key]
        else:
            # Remove expired entry
            del _memory_cache[cache_key]
            if cache_key in _cache_timestamps:
                del _cache_timestamps[cache_key]
    
    return None

def _set_to_cache(cache_key, value, timeout=300):
    """Set value to cache with fallback to memory cache"""
    try:
        # Try Django cache first
        cache.set(cache_key, value, timeout)
    except Exception as e:
        logger.warning(f"Django cache failed, using memory cache: {e}")
        # Fallback to memory cache
        _memory_cache[cache_key] = value
        _cache_timestamps[cache_key] = time.time()

def cache_prediction(timeout=300):  # 5 minutes default
    """
    Decorator to cache prediction results
    
    Args:
        timeout: Cache timeout in seconds
    """
    def decorator(func):
        @wraps(func)
        def wrapper(ticker, *args, **kwargs):
            # Create cache key based on ticker and function name (clean key)
            cache_key = f"prediction_{func.__name__}_{ticker}"
            
            # Try to get from cache first
            cached_result = _get_from_cache(cache_key)
            if cached_result is not None:
                logger.info(f"Cache hit for ticker: {ticker}")
                return cached_result
            
            # If not in cache, compute and store
            logger.info(f"Cache miss for ticker: {ticker}, computing prediction...")
            result = func(ticker, *args, **kwargs)
            
            # Store in cache
            _set_to_cache(cache_key, result, timeout)
            logger.info(f"Cached prediction for ticker: {ticker}")
            
            return result
        
        return wrapper
    return decorator


def cache_technical_indicators(timeout=600):  # 10 minutes default
    """
    Decorator to cache technical indicators
    
    Args:
        timeout: Cache timeout in seconds
    """
    def decorator(func):
        @wraps(func)
        def wrapper(ticker, *args, **kwargs):
            cache_key = f"indicators_{func.__name__}_{ticker}"
            
            cached_result = _get_from_cache(cache_key)
            if cached_result is not None:
                logger.info(f"Cache hit for indicators: {ticker}")
                return cached_result
            
            logger.info(f"Cache miss for indicators: {ticker}, computing...")
            result = func(ticker, *args, **kwargs)
            
            _set_to_cache(cache_key, result, timeout)
            logger.info(f"Cached indicators for ticker: {ticker}")
            
            return result
        
        return wrapper
    return decorator


def cache_market_data(timeout=1800):  # 30 minutes default
    """
    Decorator to cache market data
    
    Args:
        timeout: Cache timeout in seconds
    """
    def decorator(func):
        @wraps(func)
        def wrapper(ticker, *args, **kwargs):
            cache_key = f"market_data_{func.__name__}_{ticker}"
            
            cached_result = _get_from_cache(cache_key)
            if cached_result is not None:
                logger.info(f"Cache hit for market data: {ticker}")
                return cached_result
            
            logger.info(f"Cache miss for market data: {ticker}, fetching...")
            result = func(ticker, *args, **kwargs)
            
            _set_to_cache(cache_key, result, timeout)
            logger.info(f"Cached market data for ticker: {ticker}")
            
            return result
        
        return wrapper
    return decorator


class CacheManager:
    """Advanced cache management utilities"""
    
    @staticmethod
    def invalidate_ticker_cache(ticker):
        """Invalidate all cache entries for a specific ticker"""
        patterns = [
            f"prediction_*_{ticker}",
            f"indicators_*_{ticker}",
            f"market_data_*_{ticker}"
        ]
        
        for pattern in patterns:
            try:
                cache.delete(pattern)
            except:
                pass
        
        # Also clear from memory cache
        keys_to_remove = [key for key in _memory_cache.keys() if ticker in key]
        for key in keys_to_remove:
            del _memory_cache[key]
            if key in _cache_timestamps:
                del _cache_timestamps[key]
        
        logger.info(f"Invalidated cache for ticker: {ticker}")
    
    @staticmethod
    def get_cache_stats():
        """Get cache statistics"""
        return {
            'cache_backend': settings.CACHES['default']['BACKEND'],
            'cache_location': settings.CACHES['default']['LOCATION'],
            'memory_cache_size': len(_memory_cache),
            'memory_cache_keys': list(_memory_cache.keys())
        }
    
    @staticmethod
    def clear_all_cache():
        """Clear all cache entries"""
        try:
            cache.clear()
        except:
            pass
        
        # Clear memory cache
        _memory_cache.clear()
        _cache_timestamps.clear()
        
        logger.info("Cleared all cache entries")
    
    @staticmethod
    def warm_up_cache(tickers):
        """Warm up cache for popular tickers"""
        from .predictor import predict
        
        for ticker in tickers:
            try:
                # This will populate the cache
                predict(ticker)
                logger.info(f"Warmed up cache for ticker: {ticker}")
            except Exception as e:
                logger.error(f"Failed to warm up cache for {ticker}: {e}")


def get_cache_key(prefix, ticker, **kwargs):
    """
    Generate a consistent cache key
    
    Args:
        prefix: Cache key prefix
        ticker: Stock ticker symbol
        **kwargs: Additional parameters to include in key
    
    Returns:
        Cache key string
    """
    # Create a hash of the parameters for consistent key generation
    params = {'ticker': ticker, **kwargs}
    params_str = json.dumps(params, sort_keys=True)
    params_hash = hashlib.md5(params_str.encode()).hexdigest()[:8]
    
    return f"{prefix}_{ticker}_{params_hash}"


def cache_with_fallback(timeout=300):
    """
    Decorator that caches results and falls back to cached data on errors
    
    Args:
        timeout: Cache timeout in seconds
    """
    def decorator(func):
        @wraps(func)
        def wrapper(ticker, *args, **kwargs):
            cache_key = f"fallback_{func.__name__}_{ticker}"
            
            try:
                # Try to get fresh data
                result = func(ticker, *args, **kwargs)
                _set_to_cache(cache_key, result, timeout)
                return result
                
            except Exception as e:
                logger.warning(f"Error computing {func.__name__} for {ticker}: {e}")
                
                # Fall back to cached data
                cached_result = _get_from_cache(cache_key)
                if cached_result is not None:
                    logger.info(f"Using cached fallback for {ticker}")
                    return cached_result
                
                # If no cached data, re-raise the exception
                raise e
        
        return wrapper
    return decorator
