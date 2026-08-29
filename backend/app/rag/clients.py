"""Thin async wrappers around the two external providers Resume Tailor
uses — Hugging Face Inference for embeddings, Groq for the tailored summary.
Both SDKs are sync, so calls run in a thread via asyncio.to_thread rather
than blocking the event loop.

Split across two providers because Hugging Face's free `hf-inference`
provider no longer serves any chat/instruct model directly (checked its
full catalog — embeddings/classification/etc. only); Groq's free tier does.
"""
import asyncio
import re
import time

import groq
from groq import Groq
from huggingface_hub import InferenceClient

from app.core.config import settings
from app.core.exceptions import AppError

_hf_client: InferenceClient | None = None
_groq_client: Groq | None = None


def _hf() -> InferenceClient:
    global _hf_client
    if _hf_client is None:
        _hf_client = InferenceClient(token=settings.hf_token)
    return _hf_client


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
        global _hf_client
        input_text = f"{_BGE_QUERY_PREFIX}{text}" if is_query else text
        last_exc: Exception | None = None
        for attempt in range(5):
            try:
                vector = _hf().feature_extraction(input_text, model=settings.hf_embedding_model)
                return vector.tolist() if hasattr(vector, "tolist") else list(vector)
            except Exception as exc:
                # Seen in this environment: an intermittent egress-path TLS
                # interception that presents a chain neither certifi nor the
                # OS trust store accepts. It clears up within a few seconds,
                # so back off and retry rather than failing the whole item —
                # a bad handshake once also leaves the singleton client's
                # pooled connection stuck, hence dropping it too.
                last_exc = exc
                _hf_client = None
                if attempt < 4:
                    time.sleep(2 * (attempt + 1))
        raise last_exc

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
                # qwen/qwen3.6-27b is a reasoning model — without reasoning_format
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
