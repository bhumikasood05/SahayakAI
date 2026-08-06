import importlib.util
import sys
from pathlib import Path

if __package__ in {None, ""}:
    package_root = Path(__file__).resolve().parents[1]
    if str(package_root) not in sys.path:
        sys.path.insert(0, str(package_root))
    from vector_store import build_vector_store
else:
    from ..vector_store import build_vector_store

__all__ = ["build_vector_store"]
