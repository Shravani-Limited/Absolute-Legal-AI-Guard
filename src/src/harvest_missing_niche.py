from uk_statute_harvester import harvest_uk_statutes

missing_terms = [
    'Artificial Intelligence', 'Cryptocurrency', 'Cryptoasset', 'Digital Markets',
    'Insolvency', 'Mergers and Acquisitions', 'Trusts', 'Defamation', 'Libel', 'Slander',
    'Administrative Law', 'Judicial Review', 'Elections', 'Devolution', 'Parliamentary',
    'Landlord and Tenant', 'Leasehold', 'Housing', 'Media', 'Broadcasting', 'Entertainment',
    'Licensing', 'Gambling', 'Sport', 'Extradition', 'Asylum', 'Discrimination', 'Equalities',
    'Mental Health', 'Coroners', 'Inquests', 'State Aid', 'Subsidy Control', 'Highways', 'Transport',
    'Animal Welfare', 'Food Safety', 'Pharmaceuticals', 'Medical Negligence', 'Ecclesiastical',
    'Admiralty', 'Shipping', 'Taxation', 'VAT'
]

print(f"🚀 Launching Missing Niche Sector Harvest ({len(missing_terms)} sectors)...")
for term in missing_terms:
    try:
        # Re-using the robust statute harvester function
        harvest_uk_statutes(limit=1200, region='all', search_term=term)
    except Exception as e:
        print(f"❌ Error harvesting {term}: {e}")
