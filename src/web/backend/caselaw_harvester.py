import httpx
from bs4 import BeautifulSoup
from typing import List, Dict
import urllib.parse

class CaselawHarvester:
    """
    Plugin for harvesting recent UK legal precedents from the National Archives Caselaw database.
    This provides real-time ground truth beyond the static knowledge base.
    """
    BASE_URL = "https://caselaw.nationalarchives.gov.uk/judgments/search"
    
    @staticmethod
    async def search_precedents(query: str, limit: int = 3) -> List[Dict]:
        """
        Searches for UK judgments related to the query.
        """
        print(f"🏛️  Harvesting UK Caselaw for: {query}...")
        params = {
            "query": query,
            "order": "relevance"
        }
        
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(CaselawHarvester.BASE_URL, params=params)
                if response.status_code != 200:
                    return []
                
                soup = BeautifulSoup(response.text, 'lxml')
                results = []
                
                # The TNA site uses specific classes for results
                # Usually judgments are in a list with class 'search-results__item' or similar
                items = soup.find_all('li', class_='search-result') or soup.find_all('div', class_='search-result')
                
                for item in items[:limit]:
                    title_link = item.find('a')
                    if not title_link:
                        continue
                        
                    title = title_link.get_text(strip=True)
                    url = "https://caselaw.nationalarchives.gov.uk" + title_link['href']
                    
                    # Extract snippet/neutral citation if possible
                    neutral_citation = item.find('span', class_='neutral-citation')
                    snippet = item.find('p', class_='search-result__snippet')
                    
                    results.append({
                        "title": title,
                        "url": url,
                        "citation": neutral_citation.get_text(strip=True) if neutral_citation else "N/A",
                        "summary": snippet.get_text(strip=True) if snippet else ""
                    })
                
                return results
        except Exception as e:
            print(f"⚠️  Caselaw Harvester Error: {e}")
            return []

async def test_harvester():
    results = await CaselawHarvester.search_precedents("data protection 2018")
    for res in results:
        print(f"- {res['title']} ({res['url']})")

if __name__ == "__main__":
    import asyncio
    asyncio.run(test_harvester())
