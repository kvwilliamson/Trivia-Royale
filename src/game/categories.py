"""Grouped trivia categories preserving all original favorites plus modern additions."""

from __future__ import annotations

CATEGORY_GROUPS: list[dict[str, object]] = [
    {
        "id": "science_tech",
        "name": "Science & Tech",
        "icon": "🔬",
        "categories": [
            "General Science",
            "Physics and Astronomy",
            "Space Exploration",
            "Medicine",
            "Toxicology",
            "Technology",
            "AI & Future Tech",
            "Famous Inventors",
            "Nature & Wildlife",
        ],
    },
    {
        "id": "world_history",
        "name": "World & History",
        "icon": "🌍",
        "categories": [
            "History",
            "Geography",
            "World Capitals",
            "France & French Culture",
            "Famous Landmarks",
            "National Parks",
            "Current Events & 2020s",
            "True Crime & Mysteries",
        ],
    },
    {
        "id": "pop_culture_arts",
        "name": "Pop Culture & Arts",
        "icon": "🎬",
        "categories": [
            "Art and Literature",
            "Music",
            "Movies",
            "TV Shows and Series",
            "1970s Culture",
            "1980s Culture",
            "1990s Culture",
            "Gaming & Esports",
            "Mythology",
            "Folklore",
        ],
    },
    {
        "id": "sports_outdoors",
        "name": "Sports & Outdoors",
        "icon": "🏆",
        "categories": [
            "Pro Football (NFL)",
            "College Football (NCAA)",
            "Cycling",
            "Hiking",
            "Horses & Equestrian",
        ],
    },
    {
        "id": "lifestyle_hobbies",
        "name": "Lifestyle & Hobbies",
        "icon": "🍷",
        "categories": [
            "Food and Drink",
            "Wine",
            "Gardening",
            "Knitting",
            "Pets",
            "Real Estate",
        ],
    },
    {
        "id": "brain_classics",
        "name": "Mind & Classics",
        "icon": "🧠",
        "categories": [
            "Philosophy",
            "Business and Economics",
            "Linguistics",
            "Riddles and Puzzles",
        ],
    },
]

ALL_CATEGORIES: list[str] = [
    cat
    for group in CATEGORY_GROUPS
    for cat in group["categories"]  # type: ignore[attr-defined]
]
