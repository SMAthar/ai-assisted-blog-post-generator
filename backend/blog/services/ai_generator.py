"""
AI Blog Post Generator Service.

Integrates with a locally running Ollama instance to generate structured,
human-like blog posts with cited sources from a simple topic/keyword prompt.
"""

import json
import logging
import re

import requests
from django.conf import settings

logger = logging.getLogger(__name__)

# ──────────────────────────────────────────────
# System Prompt — the core of authentic content generation
# ──────────────────────────────────────────────
SYSTEM_PROMPT = """You are an expert content writer and researcher. Your job is to write blog posts
that are engaging, well-researched, and indistinguishable from human-written content.

WRITING STYLE RULES:
1. Use a conversational yet authoritative tone
2. Vary sentence length — mix short punchy sentences with longer explanatory ones
3. Include personal observations and rhetorical questions
4. Use concrete examples and analogies
5. Avoid these AI-typical phrases: "In conclusion", "It's important to note",
   "Delve into", "In today's world", "It's worth noting", "Landscape",
   "Navigating", "Realm", "Unleash", "Revolutionize", "Game-changer",
   "Dive deep", "At the end of the day"
6. Start with an engaging hook — a surprising fact, question, or anecdote
7. End with a thought-provoking insight, NOT a generic summary
8. Use active voice predominantly
9. Include occasional colloquialisms appropriate to the topic
10. Break up long sections with subheadings

STRUCTURE RULES:
1. Title: Compelling, specific, and under 70 characters
2. Opening paragraph: Hook the reader immediately (no generic intros)
3. Body: 3-5 sections with H2 headings, optionally with H3 sub-sections
4. Use bullet points and numbered lists where appropriate
5. Include at least one blockquote (from a source or as emphasis)
6. Closing: Forward-looking insight or call to action (not a summary)

SOURCE REQUIREMENTS:
1. Reference at least 3 real, verifiable sources
2. Integrate sources naturally into the text (not just listed at the end)
3. Each source must have a title and a plausible URL
4. Sources should be from reputable publications, research papers, or official sites

OUTPUT FORMAT:
Return a valid JSON object with this exact structure:
{
  "title": "Post title here",
  "excerpt": "A compelling 1-2 sentence summary (under 160 chars)",
  "meta_description": "SEO-optimized description (under 155 chars)",
  "content": "Full HTML content with <h2>, <h3>, <p>, <ul>, <ol>, <blockquote> tags",
  "sources": [
    {"title": "Source Title", "url": "https://example.com/article"}
  ],
  "tags": ["tag1", "tag2", "tag3"]
}

IMPORTANT: Return ONLY the JSON object. No markdown code fences, no extra text, no explanation."""


def _build_user_prompt(topic, tone='professional', audience='general', word_count=800):
    """Build the user-facing prompt with generation parameters."""
    return f"""Write a blog post about: {topic}

Additional instructions:
- Tone: {tone}
- Target audience: {audience}
- Approximate word count: {word_count} words
- Make it feel authentic and human-written
- Include specific data points, examples, and expert references
- Ensure the sources are real and verifiable if possible"""


def _extract_json(text):
    """
    Extract a JSON object from the AI response, handling cases where
    the response may include markdown code fences or extra text.
    """
    # Try direct parse first
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Try to extract JSON from markdown code block
    json_match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', text, re.DOTALL)
    if json_match:
        try:
            return json.loads(json_match.group(1))
        except json.JSONDecodeError:
            pass

    # Try to find the outermost JSON object
    brace_depth = 0
    start_idx = None
    for i, char in enumerate(text):
        if char == '{':
            if brace_depth == 0:
                start_idx = i
            brace_depth += 1
        elif char == '}':
            brace_depth -= 1
            if brace_depth == 0 and start_idx is not None:
                try:
                    return json.loads(text[start_idx:i + 1])
                except json.JSONDecodeError:
                    start_idx = None

    raise ValueError('Could not extract valid JSON from AI response')


def _validate_response(data):
    """Validate that the AI response has all required fields."""
    required_fields = ['title', 'content']
    for field in required_fields:
        if field not in data or not data[field]:
            raise ValueError(f'AI response missing required field: {field}')

    # Set defaults for optional fields
    data.setdefault('excerpt', '')
    data.setdefault('meta_description', '')
    data.setdefault('sources', [])
    data.setdefault('tags', [])

    # Validate sources format
    if isinstance(data['sources'], list):
        data['sources'] = [
            s for s in data['sources']
            if isinstance(s, dict) and 'title' in s and 'url' in s
        ]

    return data


def generate_blog_post(topic, tone='professional', audience='general', word_count=800):
    """
    Generate a blog post using a local Ollama instance.

    Args:
        topic: The topic, title, or keywords for the blog post.
        tone: Writing tone (professional, casual, technical, storytelling).
        audience: Target audience (general, developers, business, beginners).
        word_count: Approximate word count (300-3000).

    Returns:
        dict with keys: title, excerpt, meta_description, content, sources, tags

    Raises:
        ValueError: If the response is invalid.
        Exception: For API errors.
    """
    ollama_base = settings.OLLAMA_BASE_URL
    model = settings.OLLAMA_MODEL

    user_prompt = _build_user_prompt(topic, tone, audience, word_count)

    logger.info(f'Generating blog post for topic: "{topic}" (tone={tone}, audience={audience})')
    logger.info(f'Using Ollama at {ollama_base} with model {model}')

    try:
        # Build the request payload for Ollama's /api/chat endpoint
        payload = {
            'model': model,
            'messages': [
                {'role': 'system', 'content': SYSTEM_PROMPT},
                {'role': 'user', 'content': user_prompt},
            ],
            'stream': False,
            'options': {
                'temperature': 0.8,
                'top_p': 0.9,
                'num_predict': 4096,
            },
        }

        # Add API key header if configured (for cloud-hosted Ollama)
        headers = {'Content-Type': 'application/json'}
        api_key = settings.OLLAMA_API_KEY
        if api_key:
            headers['Authorization'] = f'Bearer {api_key}'

        response = requests.post(
            f'{ollama_base}/api/chat',
            json=payload,
            headers=headers,
            timeout=300,  # 5 min timeout for large models
        )
        response.raise_for_status()

        result = response.json()
        raw_text = result.get('message', {}).get('content', '')

        if not raw_text:
            raise ValueError('Empty response from Ollama')

        logger.debug(f'Raw AI response length: {len(raw_text)} chars')

        # Parse and validate
        data = _extract_json(raw_text)
        data = _validate_response(data)

        logger.info(f'Successfully generated post: "{data["title"]}"')
        return data

    except requests.exceptions.ConnectionError:
        logger.error(f'Cannot connect to Ollama at {ollama_base}. Is Ollama running?')
        raise ValueError(
            f'Cannot connect to Ollama at {ollama_base}. '
            'Make sure Ollama is running (ollama serve).'
        )
    except requests.exceptions.Timeout:
        logger.error('Ollama request timed out')
        raise ValueError(
            'The AI model took too long to respond. '
            'This can happen with large models — try again or use a shorter word count.'
        )
    except Exception as e:
        logger.error(f'AI generation failed: {e}')
        raise
