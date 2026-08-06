# app/rag/__init__.py

__all__ = [
    "build_vector_store",
    "retrieve_medical_context"
]


def __getattr__(name):

    if name == "retrieve_medical_context":
        from .rag import retrieve_medical_context
        return retrieve_medical_context

    if name == "build_vector_store":
        from .vector_store import build_vector_store
        return build_vector_store

    raise AttributeError(
        f"module has no attribute {name}"
    )