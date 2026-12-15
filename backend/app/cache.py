import threading
from functools import lru_cache, wraps


def cached(maxsize=32):
    """
    lru_cache yang aman untuk request paralel (single-flight).

    FastAPI menjalankan endpoint sync di threadpool. Dengan lru_cache biasa,
    beberapa request yang datang bersamaan saat cache masih kosong akan
    menghitung ulang hal yang sama secara paralel (mis. memuat dan
    membangun dataset berkali-kali). Lock membuat request berikutnya
    menunggu hasil perhitungan pertama lalu memakai cache-nya.
    """

    def decorator(func):
        cached_func = lru_cache(maxsize=maxsize)(func)
        lock = threading.Lock()

        @wraps(func)
        def wrapper(*args, **kwargs):
            with lock:
                return cached_func(*args, **kwargs)

        wrapper.cache_clear = cached_func.cache_clear
        wrapper.cache_info = cached_func.cache_info
        return wrapper

    return decorator
