from uk_statute_harvester import harvest_uk_statutes

terms = [
    'Treaty', 'Convention', 'Protocol', 'International', 'Agreement',
    'Retained EU Law', 'European Union', 'UN', 'NATO', 'Hague', 'Geneva',
    'Cross-border', 'Extradition', 'Diplomatic', 'Sovereign', 'Foreign',
    'Commonwealth', 'Global', 'Multilateral', 'Sanctions', 'Embassy'
]

print(f"🌍 Launching International Law Harvest ({len(terms)} areas)...")
for term in terms:
    try:
        harvest_uk_statutes(limit=1500, region='all', search_term=term)
    except Exception as e:
        print(f"❌ Error harvesting {term}: {e}")
