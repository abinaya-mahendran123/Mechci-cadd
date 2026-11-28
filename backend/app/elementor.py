"""Turn Elementor's JSON post meta into a small, renderable page payload.

Elementor data is only read for content and structure. Visual styling in the
React app comes from the Finixpa design system, not from Elementor settings.
"""
from __future__ import annotations

import json
from typing import Any

from .config import settings

# Settings kept for each widget type. Anything else is noise for the SPA.
WIDGET_FIELDS: dict[str, list[str]] = {
    "heading": ["title", "header_size", "align", "align_tablet", "align_mobile"],
    "text-editor": ["text", "editor"],
    "image": ["image", "caption", "link", "align"],
    "button": ["text", "link", "align", "size", "style"],
    "icon-box": ["title_text", "description_text", "selected_icon", "link"],
    "icon-list": ["icon_list", "layout", "align"],
    "counter": ["starting_number", "ending_number", "title", "prefix", "suffix", "duration", "align"],
    "image-carousel": ["carousel", "slides_to_show", "slides_to_show_tablet", "slides_to_show_mobile", "link"],
    "testimonial-carousel": ["slides", "slides_per_view", "skin"],
    "divider": ["style", "line", "align"],
    "social-icons": ["social_icon_list", "shape", "align"],
    "form": ["form_fields", "submit_button_text", "success_message", "form_name", "email_subject", "button_size"],
    "call-to-action": ["title", "description", "button", "button_text", "button_link", "bg_image", "align"],
    "icon": ["selected_icon", "link"],
    "html": ["html"],
    "video": ["video_url", "link"],
    "google_maps": ["address", "zoom", "height"],
}

COMMON_FIELDS = ["_css_class", "css_classes"]


def _rewrite_urls(value: Any) -> Any:
    """Point stored asset URLs at the configured public site."""
    if isinstance(value, str):
        for origin in ("http://localhost:8000", "https://mechci.com", "http://mechci.com"):
            if origin in value:
                value = value.replace(origin, settings.PUBLIC_SITE_URL)
        return value
    if isinstance(value, list):
        return [_rewrite_urls(v) for v in value]
    if isinstance(value, dict):
        return {k: _rewrite_urls(v) for k, v in value.items()}
    return value


def _clean_settings(widget_type: str, settings_in: dict[str, Any]) -> dict[str, Any]:
    keys = WIDGET_FIELDS.get(widget_type)
    if keys is None:
        # Unknown widget: keep a small, safe subset so nothing breaks.
        keys = ["title", "text", "description", "image", "link", "url"]
    keys = keys + COMMON_FIELDS
    result: dict[str, Any] = {}
    for key in keys:
        if key in settings_in and settings_in[key] not in (None, "", [], {}):
            result[key] = _rewrite_urls(settings_in[key])
    return result


def _parse_widget(raw: dict[str, Any]) -> dict[str, Any]:
    widget_type = raw.get("widgetType", "unknown")
    return {
        "id": raw.get("id"),
        "type": widget_type,
        "settings": _clean_settings(widget_type, raw.get("settings") or {}),
    }


def _parse_container(raw: dict[str, Any]) -> dict[str, Any]:
    """Parse a section, inner-section or Elementor container."""
    node: dict[str, Any] = {
        "id": raw.get("id"),
        "elType": raw.get("elType", "section"),
        "settings": {
            "background_image": _rewrite_urls((raw.get("settings") or {}).get("background_image")),
            "background_slideshow_gallery": _rewrite_urls(
                (raw.get("settings") or {}).get("background_slideshow_gallery")
            ),
            "background_color": (raw.get("settings") or {}).get("background_color"),
        },
        "columns": [],
    }

    for element in raw.get("elements") or []:
        el_type = element.get("elType")
        if el_type == "widget":
            # A widget directly inside a container (Elementor flex layout).
            node["columns"].append({
                "id": f"auto-{element.get('id')}",
                "settings": {},
                "widgets": [_parse_widget(element)],
                "children": [],
            })
        elif el_type in {"column", "container"}:
            column: dict[str, Any] = {
                "id": element.get("id"),
                "settings": {
                    "_column_size": (element.get("settings") or {}).get("_column_size"),
                },
                "widgets": [],
                "children": [],
            }
            for child in element.get("elements") or []:
                child_type = child.get("elType")
                if child_type == "widget":
                    column["widgets"].append(_parse_widget(child))
                elif child_type in {"section", "container"}:
                    column["children"].append(_parse_container(child))
            node["columns"].append(column)
        elif el_type == "section":
            node["children"] = node.get("children", [])
            node["children"].append(_parse_container(element))

    return node


def parse_elementor_data(raw_json: str | None) -> list[dict[str, Any]]:
    if not raw_json:
        return []
    try:
        raw = json.loads(raw_json)
    except (TypeError, json.JSONDecodeError):
        return []
    if not isinstance(raw, list):
        return []
    return [_parse_container(item) for item in raw if item.get("elType") in {"section", "container"}]
