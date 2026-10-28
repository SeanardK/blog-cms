import re

import markdown
import nh3

allowed_tags = {
    "a",
    "blockquote",
    "br",
    "code",
    "del",
    "em",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "hr",
    "img",
    "li",
    "ol",
    "p",
    "pre",
    "strong",
    "table",
    "tbody",
    "td",
    "th",
    "thead",
    "tr",
    "ul",
}
allowed_attributes = {"a": {"href", "title"}, "img": {"src", "alt", "title"}}
top_heading = re.compile(r"<(/?)h1>")


def keep_attribute(tag: str, attribute: str, value: str) -> str | None:
    if tag == "img" and attribute == "src" and not value.startswith("https://"):
        return None
    return value


def render_markdown(body: str) -> str:
    html = markdown.markdown(body, extensions=["fenced_code", "tables", "sane_lists"])
    return nh3.clean(
        top_heading.sub(r"<\1h2>", html),
        tags=allowed_tags,
        attributes=allowed_attributes,
        attribute_filter=keep_attribute,
        url_schemes={"http", "https", "mailto"},
        link_rel="noopener noreferrer nofollow",
    )
