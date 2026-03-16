from uk_statute_harvester import harvest_uk_statutes

terms = [
    'Railway', 'Byelaws', 'Council', 'Military', 'Maritime', 'Aviation',
    'University', 'Health', 'Environmental', 'Tax', 'Employment', 'Property',
    'Criminal', 'Immigration', 'Data Protection', 'Consumer', 'Corporate',
    'Family', 'Education', 'Charity', 'Police', 'Agriculture', 'Space',
    'Satellite', 'Treaty', 'Human Rights', 'Cybersecurity', 'Intellectual Property',
    'Financial Services', 'Energy', 'Construction', 'Planning', 'Procurement',
    'Competition', 'Telecommunications', 'Social Security', 'Pensions',
    'Fisheries', 'Nuclear', 'Customs', 'Trade', 'Banking', 'Insurance'
]

print(f"🚀 Launching Ultimate Niche Sector Harvest ({len(terms)} sectors)...")
for term in terms:
    try:
        harvest_uk_statutes(limit=1200, region='all', search_term=term)
    except Exception as e:
        print(f"❌ Error harvesting {term}: {e}")
