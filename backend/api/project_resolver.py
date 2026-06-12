import requests
from bs4 import BeautifulSoup
import urllib.parse
import re
import logging

logger = logging.getLogger("backend")

KNOWN_DEVELOPERS = {
    "emaar": 1,
    "sobha": 2,
    "nakheel": 3,
    "damac": 4,
    "danube": 5,
    "binghatti": 3,  # Map to developer with similar premium
    "ellington": 2,
    "select group": 3,
    "meraas": 1,
    "dubai properties": 3,
    "deyaar": 4,
    "omniyat": 1,
    "aldar": 2,
    "azizi": 4,
    "arada": 3
}

KNOWN_COMMUNITIES = {
    "dubai hills": 1,
    "jvc": 2,
    "jumeirah village circle": 2,
    "business bay": 3,
    "emaar south": 4,
    "dubai marina": 5,
    "downtown dubai": 5,
    "palm jumeirah": 5,
    "jlt": 5,
    "jumeirah lake towers": 5,
    "arabian ranches": 1,
    "meydan": 3,
    "mbr city": 1,
    "al furjan": 2,
    "dubailand": 2,
    "town square": 2,
    "mudon": 2,
    "damac hills": 4,
    "damac lagoons": 2,
    "creek harbour": 1,
    "dubai creek harbour": 1
}

# Cache to avoid hitting search engine repeatedly
_resolver_cache = {}

def resolve_project_details(project_name: str) -> dict:
    cleaned_name = project_name.lower().strip()
    if cleaned_name in _resolver_cache:
        logger.info(f"Project resolver cache hit for: {project_name}")
        return _resolver_cache[cleaned_name]

    logger.info(f"Project resolver cache miss for: {project_name}. Searching internet...")
    
    query = f"Dubai real estate {project_name} developer community completion handover price"
    url = f"https://html.duckduckgo.com/html/?q={urllib.parse.quote(query)}"
    headers = {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }
    
    snippets = []
    try:
        r = requests.get(url, headers=headers, timeout=8)
        if r.status_code == 200:
            soup = BeautifulSoup(r.text, 'html.parser')
            for a in soup.find_all('a', class_='result__snippet'):
                snippets.append(a.get_text())
    except Exception as e:
        logger.error(f"Failed to query internet for project {project_name}: {str(e)}")

    combined_text = " ".join(snippets)
    
    # 1. Match developer
    developer_name = "Emaar"  # default
    developer_id = 1
    for dev, dev_id in KNOWN_DEVELOPERS.items():
        if re.search(r'\b' + re.escape(dev) + r'\b', combined_text, re.IGNORECASE):
            developer_name = dev.capitalize()
            developer_id = dev_id
            break
            
    # 2. Match community
    community_name = "Dubai Hills"  # default
    community_id = 1
    for comm, comm_id in KNOWN_COMMUNITIES.items():
        if re.search(r'\b' + re.escape(comm) + r'\b', combined_text, re.IGNORECASE):
            community_name = comm.title()
            if community_name.upper() == "JVC":
                community_name = "JVC"
            elif community_name.upper() == "JUMEIRAH VILLAGE CIRCLE":
                community_name = "JVC"
            community_id = comm_id
            break

    # 3. Match completion date / handover year
    years = re.findall(r'\b(202[4-9]|2030)\b', combined_text)
    completion_year = years[0] if years else "2027"
    completion_date = f"{completion_year}-12-31"

    # 4. Sentiment heuristics
    positive_words = ["luxury", "premium", "beautiful", "high demand", "strong", "growth", "popular", "excellent", "sold out", "successful", "modern", "stunning", "iconic"]
    negative_words = ["delay", "dispute", "cancelled", "overpriced", "slow", "complaint", "legal", "problem", "risk", "issues"]
    
    pos_count = sum(1 for word in positive_words if re.search(r'\b' + re.escape(word) + r'\b', combined_text, re.IGNORECASE))
    neg_count = sum(1 for word in negative_words if re.search(r'\b' + re.escape(word) + r'\b', combined_text, re.IGNORECASE))
    
    sentiment_score = 0.0
    if (pos_count + neg_count) > 0:
        sentiment_score = (pos_count - neg_count) / (pos_count + neg_count)
        
    if sentiment_score >= 0.3:
        sentiment = f"Strong Positive: Internet searches indicate high market demand, strong investor sentiment, and solid developer reputation for premium finishes."
    elif sentiment_score >= 0.0:
        sentiment = f"Moderate Positive: Favorable market sentiment with steady interest and positive feedback in the community."
    elif sentiment_score >= -0.3:
        sentiment = f"Neutral: Steady market dynamics; average search sentiments with balanced buyer and seller feedback."
    else:
        sentiment = f"Cautionary: Search results indicate potential delays, lower interest, or negative community comments."

    result = {
        "project_name": project_name,
        "developer_name": developer_name,
        "developer_id": developer_id,
        "community_name": community_name,
        "community_id": community_id,
        "completion_date": completion_date,
        "market_sentiment": sentiment,
        "sentiment_score": round(sentiment_score, 2),
        "source": "Internet Web Search (DuckDuckGo Live)"
    }
    
    _resolver_cache[cleaned_name] = result
    return result
