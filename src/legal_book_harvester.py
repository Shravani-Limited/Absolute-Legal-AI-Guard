import requests
import json
import os
import time
import sys
from bs4 import BeautifulSoup

def log(msg):
    print(msg)
    sys.stdout.flush()

def harvest_uol_press():
    """
    IALS / University of London Press PDFs based on ISBN patterns.
    """
    log("📚 Harvesting IALS / UoL Press Open Books...")
    os.makedirs("data/law_books/uol_press", exist_ok=True)
    
    # Common ISBNs from the series pages found in analysis
    isbns = [
        "9781911507369", "9781911507116", "9781911507161", "9781911507017",
        "9781911507215", "9781911507260", "9781474450371" 
    ]
    
    for isbn in isbns:
        url = f"https://uolpress.co.uk/wp-content/uploads/wpallimport/files/pdfs/{isbn}.pdf"
        try:
            res = requests.get(url, stream=True, timeout=30)
            if res.status_code == 200:
                with open(f"data/law_books/uol_press/{isbn}.pdf", "wb") as f:
                    for chunk in res.iter_content(chunk_size=8192):
                        f.write(chunk)
                log(f"✅ Downloaded ISBN: {isbn}")
            time.sleep(1)
        except: pass

def harvest_freebookcentre():
    """
    Crawls FreeBookCentre for high-value legal book IDs.
    """
    log("📚 Harvesting FreeBookCentre Law Collections...")
    os.makedirs("data/law_books/freebookcentre", exist_ok=True)
    
    # IDs found in analysis + common range
    ids = range(7000, 7100) 
    for book_id in ids:
        url = f"https://www.freebookcentre.net/law-books-download/gotoweb.php?id={book_id}"
        try:
            res = requests.get(url, allow_redirects=True, timeout=20)
            if res.status_code == 200 and "application/pdf" in res.headers.get("Content-Type", ""):
                with open(f"data/law_books/freebookcentre/book_{book_id}.pdf", "wb") as f:
                    f.write(res.content)
                log(f"✅ Captured Book ID: {book_id}")
            time.sleep(0.5)
        except: pass

if __name__ == "__main__":
    harvest_uol_press()
    harvest_freebookcentre()
