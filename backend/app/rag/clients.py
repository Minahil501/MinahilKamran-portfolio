"""Resume Tailor's two model calls: embeddings run in-process (fastembed/ONNX,
no API key or quota), Groq writes the tailored summary. Both are sync, so
calls run in a thread via asyncio.to_thread rather than blocking the event loop.
"""
import asyncio
import os
import re
import threading

import groq
from fastembed import TextEmbedding
from groq import Groq

from app.core.config import settings
from app.core.exceptions import AppError

# Not configurable: every vector in content_embeddings came from this model, so
# changing it means re-running the backfill. The Dockerfile pre-downloads it.
EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"

_embedder: TextEmbedding | None = None
_embedder_lock = threading.Lock()
_groq_client: Groq | None = None


def _get_embedder() -> TextEmbedding:
    global _embedder
    with _embedder_lock:  # concurrent first requests must not load it twice
        if _embedder is None:
            _embedder = TextEmbedding(EMBEDDING_MODEL, cache_dir=os.getenv("FASTEMBED_CACHE_PATH"), threads=1)
        return _embedder


def _groq() -> Groq:
    global _groq_client
    if _groq_client is None:
        _groq_client = Groq(api_key=settings.groq_api_key)
    return _groq_client


# BAAI/bge-small-en-v1.5 is retrieval-tuned and asymmetric: the query side
# needs this instruction prefix to align with how the passage side (project/
# skill/experience text, embedded with no prefix) was indexed. Without it,
# scores drop back toward the same "genre mismatch" ceiling a plain
# symmetric model like all-MiniLM-L6-v2 has. See BGE's model card.
_BGE_QUERY_PREFIX = "Represent this sentence for searching relevant passages: "


async def embed_text(text: str, is_query: bool = False) -> list[float]:
    def _call() -> list[float]:
        input_text = f"{_BGE_QUERY_PREFIX}{text}" if is_query else text
        return next(iter(_get_embedder().embed([input_text]))).tolist()

    return await asyncio.to_thread(_call)


# Groq's error message embeds a human-readable retry hint like
# "Please try again in 47m52.8s." — surfaced as-is rather than a flat
# "try again later" since the free tier's daily quota reset genuinely
# can be the better part of an hour away.
_RETRY_HINT_RE = re.compile(r"try again in (.+?s)\.")


async def generate_summary(prompt: str) -> str:
    def _call() -> str:
        try:
            response = _groq().chat.completions.create(
                model=settings.groq_chat_model,
                messages=[{"role": "user", "content": prompt}],
                # qwen/qwen3.8-27b is a reasoning model — without reasoning_format
                # its <think> tokens leak into the visible content, and they
                # still count against max_tokens even hidden. The response now
                # also includes a multi-paragraph cover letter body alongside
                # the summary/project_reasons JSON, so this needs real headroom
                # — a lower budget was observed truncating the JSON mid-string.
                max_tokens=6000,
                reasoning_format="hidden",
            )
            return (response.choices[0].message.content or "").strip()
        except groq.RateLimitError as exc:
            hint = _RETRY_HINT_RE.search(str(exc))
            suffix = f" Try again in {hint.group(1)}." if hint else " Please try again shortly."
            raise AppError(
                "GENERATION_RATE_LIMITED",
                f"The AI generation service has hit its usage limit for now.{suffix}",
                429,
            ) from exc
        except groq.APIStatusError as exc:
            raise AppError(
                "GENERATION_UNAVAILABLE",
                "The AI generation service is temporarily unavailable. Please try again shortly.",
                502,
            ) from exc

    return await asyncio.to_thread(_call)
