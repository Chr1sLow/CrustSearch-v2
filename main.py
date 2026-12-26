from bs4 import BeautifulSoup
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from dotenv import load_dotenv
from heapq import heappush, heappop
from itertools import count
from urllib.parse import urlparse, urljoin, urldefrag
from os import getenv
import random
import requests
import sqlite3
import time
import threading

from indexing.indexer import index, index_images, download_nltk
from ranking.pagerank import ranking, tf_idf, combine_scores

HEADERS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0.3 Safari/605.1.15',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/92.0.4515.107 Safari/537.36'
]

# Some sites, like Wikipedia, refuse to send robots.txt to the default user agent
ROBOTS_HEADERS = {'User-Agent': 'CrustSearch/2.0'}

# Seconds between two page requests to the same domain
DOMAIN_DELAY = 2.0

# Status codes that sites use to ask for fewer requests
SLOW_DOWN_CODES = (419, 429)
# Seconds to leave a domain alone after that. Doubles each time it happens in a row
SLOW_DOWN_PAUSE = 30
# Leave the domain for the next run after this many in a row, or if it asks for a longer pause than this
MAX_SLOW_DOWNS = 4
MAX_PAUSE = 300

# Number of URLs to crawl. Set URLS_TO_PARSE in .env. Default 10,000.
load_dotenv()
MAX_URLS = int(getenv("URLS_TO_PARSE") or 10000)

# Raised when a site asks for fewer requests
class SlowDown(Exception):
    def __init__(self, response):
        super().__init__(f"{response.status_code} from {response.url}")
        retry_after = response.headers.get("Retry-After", "")
        self.wait = int(retry_after) if retry_after.isdecimal() else 0

# The URLs left to crawl, with a separate queue for each domain.
# take() gives out the oldest URL whose domain can be visited now, so no worker waits
# for a busy domain while another one is free. It has its own lock, so it is safe to
# call with or without the database lock.
class Frontier:
    def __init__(self):
        self.changed = threading.Condition()
        self.numbers = count()
        self.urls = {}          # domain -> queue of (number, url), oldest first
        self.seen = set()
        self.ready = []         # heap of (number of the domain's oldest url, domain)
        self.waiting = []       # heap of (time the domain can be visited, domain)
        self.active = set()     # domains that are in a heap or held by a worker
        self.next_request = {}  # domain -> earliest time of its next request
        self.slow_downs = {}    # domain -> times in a row it asked to slow down
        self.skipped = set()    # domains left for the next run
        self.working = 0
        self.stopped = False

    def add(self, urls):
        with self.changed:
            for url in urls:
                domain = urlparse(url).netloc
                if url in self.seen or domain in self.skipped:
                    continue
                self.seen.add(url)
                self._append(domain, url)
            self.changed.notify_all()

    # Wait for a URL that can be visited now. Returns None when the crawl is over.
    # The worker holds the domain until it calls release(), and must call done() at the end.
    def take(self):
        with self.changed:
            while not self.stopped:
                now = time.monotonic()
                while self.waiting and self.waiting[0][0] <= now:
                    self._schedule(heappop(self.waiting)[1])

                if self.ready:
                    domain = heappop(self.ready)[1]
                    # The domain may have been paused or skipped after it was scheduled
                    if not self.urls[domain] or self.next_request.get(domain, 0) > now:
                        self._schedule(domain)
                        continue
                    self.working += 1
                    return self.urls[domain].popleft()[1]

                # Nothing is left, and no worker can add more links
                if not self.waiting and self.working == 0:
                    break
                self.changed.wait(self.waiting[0][0] - now if self.waiting else None)
            return None

    # Let other workers visit the domain again after the delay
    def release(self, domain, delay=0):
        with self.changed:
            self._delay(domain, delay)
            self._schedule(domain)
            self.changed.notify_all()

    # The domain asked for fewer requests: leave it alone for a while, then try the url again
    def pause(self, domain, url, wait):
        with self.changed:
            if domain in self.skipped:
                return
            # Requests that were already on their way count as one refusal
            if self.next_request.get(domain, 0) <= time.monotonic() + DOMAIN_DELAY:
                self.slow_downs[domain] = self.slow_downs.get(domain, 0) + 1
                if self.slow_downs[domain] >= MAX_SLOW_DOWNS or wait > MAX_PAUSE:
                    print(f"Leaving {domain} for the next run")
                    self.skipped.add(domain)
                    self.urls[domain].clear()
                    return
                self._delay(domain, max(wait, SLOW_DOWN_PAUSE * 2 ** (self.slow_downs[domain] - 1)))
            self._append(domain, url)
            self.changed.notify_all()

    # The domain sent a page, so it is no longer asking to slow down
    def accepted(self, domain):
        with self.changed:
            self.slow_downs.pop(domain, None)

    def done(self):
        with self.changed:
            self.working -= 1
            self.changed.notify_all()

    def stop(self):
        with self.changed:
            self.stopped = True
            self.changed.notify_all()

    # The methods below must be called while holding self.changed
    def _append(self, domain, url):
        self.urls.setdefault(domain, deque()).append((next(self.numbers), url))
        if domain not in self.active:
            self._schedule(domain)

    def _delay(self, domain, seconds):
        self.next_request[domain] = max(self.next_request.get(domain, 0), time.monotonic() + seconds)

    def _schedule(self, domain):
        if not self.urls[domain]:
            self.active.discard(domain)
            return
        self.active.add(domain)
        start = self.next_request.get(domain, 0)
        if start > time.monotonic():
            heappush(self.waiting, (start, domain))
        else:
            heappush(self.ready, (self.urls[domain][0][0], domain))

# Connect to db and create tables if they do not exist yet
def db_connect():
    connection = sqlite3.connect("search.db", check_same_thread=False)
    cursor = connection.cursor()

    # Create SQL tables if they do not exist yet
    cursor.execute('''CREATE TABLE IF NOT EXISTS URLs (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        url TEXT UNIQUE NOT NULL,
                        title TEXT,
                        description TEXT,
                        word_count INTEGER,
                        final_rank REAL DEFAULT NULL,
                        crawled BOOLEAN DEFAULT 0
                    )''')
    cursor.execute('''CREATE TABLE IF NOT EXISTS WORDS (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        word TEXT UNIQUE NOT NULL
                    )''')
    cursor.execute('''CREATE TABLE IF NOT EXISTS IMAGES (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        title TEXT,
                        alt TEXT,
                        context TEXT,
                        source_url INTEGER NOT NULL,
                        image TEXT UNIQUE NOT NULL,
                        FOREIGN KEY (source_url) REFERENCES URLs(id)
                    )''')
    cursor.execute('''CREATE TABLE IF NOT EXISTS INVERTED_INDEX (
                        word_id INTEGER NOT NULL,
                        page_id INTEGER NOT NULL,
                        frequency INTEGER DEFAULT 1,
                        score DEFAULT NULL,
                        UNIQUE (word_id, page_id),
                        FOREIGN KEY (word_id) REFERENCES WORDS(id),
                        FOREIGN KEY (page_id) REFERENCES URLs(id)
                    )''')
    cursor.execute('''CREATE TABLE IF NOT EXISTS BLOCKED_URLs (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        url TEXT UNIQUE NOT NULL
                    )''')
    cursor.execute('''CREATE TABLE IF NOT EXISTS CONNECTIONS (
                        source_id INTEGER NOT NULL,
                        target_id INTEGER NOT NULL,
                        FOREIGN KEY (source_id) REFERENCES URLs(id),
                        FOREIGN KEY (target_id) REFERENCES URLs(id)
                    )''')
    cursor.execute('''CREATE TABLE IF NOT EXISTS RANKS (
                        url_id INTEGER UNIQUE NOT NULL,
                        rank REAL NOT NULL,
                        FOREIGN KEY (url_id) REFERENCES URLs(id)
                   )''')

    return connection, cursor

# Get the paths that a site's robots.txt disallows for every crawler. Each site is asked only once
def get_disallowed(args, site):
    robots = args["robots"]
    if site in robots:
        return robots[site]

    response = requests.get(f"{site}/robots.txt", headers=ROBOTS_HEADERS, timeout=10)
    if response.status_code in SLOW_DOWN_CODES:
        raise SlowDown(response)

    disallowed = []
    current_agent = None
    # An error page has no rules in it
    lines = response.text.splitlines() if response.ok else []
    for line in lines:
        line = line.split("#", 1)[0].strip()
        if line.lower().startswith("user-agent:"):
            current_agent = line.split(":", 1)[1].strip()
        if line.lower().startswith("disallow:"):
            path = line.split(":", 1)[1].strip()
            if current_agent == "*" and path:
                disallowed.append(path)

    # A server error may be temporary, so ask again for the next page
    if response.status_code < 500:
        robots[site] = disallowed
    return disallowed

# Check robots.txt on each site to prevent going to unauthorized site and getting blocked
def can_parse(args, url):
    parsed_url = urlparse(url)

    if not parsed_url.scheme or not parsed_url.netloc:
        print(f"Invalid URL format: {url}")
        return False

    # Only process HTTP/HTTPS URLs
    if parsed_url.scheme not in ('http', 'https'):
        print(f"Skipping non-HTTP URL: {url}")
        return False

    site = f"{parsed_url.scheme}://{parsed_url.netloc}"
    robots_url = f"{site}/robots.txt"
    try:
        for path in get_disallowed(args, site):
            if parsed_url.path.startswith(path):
                print(f"DISALLOWED: {robots_url}")
                return False
        return True
    except SlowDown:
        raise
    except requests.RequestException as e:
        print(f"Failed to access robots.txt: {robots_url}")
        print(f"Error: {e}")
        return False
    except Exception as e:
        print(f"Error with Robots.txt: {e}")
        return False

def parse_links(args, current_url, hyperlinks):
    frontier = args["frontier"]
    lock = args["lock"]
    connection = args["connection"]
    cursor = args["cursor"]
    connections = set()

    # Buffer to prevent too many sql injections
    BATCH_SIZE = 500
    buffer = []

    with lock:
        cursor.execute("SELECT id FROM URLs WHERE url = ?", (current_url, ))
        row = cursor.fetchone()
        if row:
            current_id = row[0]
        else:
            return

    for hyperlink in hyperlinks:
        try:
            url, _ = urldefrag(urljoin(current_url, hyperlink["href"]))

            # Skip non-web links, links to this same page, and repeats
            if not url.startswith(("http://", "https://")):
                continue
            if url == current_url or url in connections:
                continue
            connections.add(url)

            with lock:
                # Check if the url is blocked
                cursor.execute("SELECT * FROM BLOCKED_URLs WHERE url = ?", (url, ))
                if not cursor.fetchone():
                    buffer.append((url,))
            if len(buffer) > BATCH_SIZE:
                with lock:
                    cursor.executemany("INSERT OR IGNORE INTO URLs (url) VALUES (?)", buffer)
                    connection.commit()

                    urls = tuple(url for (url,) in buffer)
                    bindings = ", ".join(["?"] * len(urls))
                    cursor.execute(f"SELECT id FROM URLs WHERE url IN ({bindings})", urls)
                    target_ids = cursor.fetchall()

                    connection_data = []
                    for target_id in target_ids:
                        connection_data.append((current_id, target_id[0]))

                    cursor.executemany("INSERT INTO CONNECTIONS (source_id, target_id) VALUES (?, ?)", connection_data)
                    connection.commit()

                    frontier.add(urls)
                    buffer = []
            connections.add(url)
            
        except Exception as e:
            print(f"Error processing hyperlink: {e}")
            continue
    if buffer:
        with lock:
            cursor.executemany("INSERT OR IGNORE INTO URLs (url) VALUES (?)", buffer)
            connection.commit()
            urls = tuple(url for (url,) in buffer)
            bindings = ", ".join(["?"] * len(urls))
            cursor.execute(f"SELECT id FROM URLs WHERE url IN ({bindings})", urls)
            target_ids = cursor.fetchall()

            connection_data = []
            for target_id in target_ids:
                connection_data.append((current_id, target_id[0]))
                
            cursor.executemany("INSERT OR IGNORE INTO CONNECTIONS (source_id, target_id) VALUES (?, ?)", connection_data)
            connection.commit()

            frontier.add(urls)
    return connections
    
def crawl(args):
    frontier = args["frontier"]
    lock = args["lock"]
    count = args["count"]
    connection = args["connection"]
    cursor = args["cursor"]
    errors = args["errors"]
    
    while True:
        url = frontier.take()
        if url is None:
            break
        domain = urlparse(url).netloc
        holding_domain = True

        try:
            with lock:
                # Get the first url that has not been crawled
                cursor.execute("SELECT id, url, crawled FROM URLs WHERE url = ? AND crawled = 0 LIMIT 1", (url, ))
                row = cursor.fetchone()
                if row is None:
                    continue        
                url_id = row[0]
                current_url = row[1]
                crawled = row[2]

            # Check robots.txt
            if not can_parse(args, current_url):
                with lock:
                    cursor.execute("INSERT OR IGNORE INTO BLOCKED_URLs (url) VALUES (?)", (url, ))
                    cursor.execute("DELETE FROM URLs WHERE url = ?", (url, ))
                    connection.commit()
                continue

            # Other workers can visit this domain again after the delay
            frontier.release(domain, DOMAIN_DELAY)
            holding_domain = False

            try:
                response = requests.get(current_url, headers={'User-Agent': random.choice(HEADERS)}, timeout=20)
                if response.status_code in SLOW_DOWN_CODES:
                    raise SlowDown(response)
                response.raise_for_status() 
            except requests.RequestException as e:
                print(f"Failed to retrieve {current_url}: {e}")
                with lock:
                    cursor.execute("INSERT OR IGNORE INTO BLOCKED_URLs (url) VALUES (?)", (current_url, ))
                    cursor.execute("DELETE FROM URLs WHERE id = ?", (url_id, ))
                    connection.commit()
                continue
            
            frontier.accepted(domain)

            # Make sure that the content of url is in HTML
            content_type = response.headers.get('Content-Type', '').lower()
            # Else insert into urls as Non-HTML and continue
            if not content_type.startswith('text/html'):
                with lock:
                    cursor.execute("SELECT id, crawled FROM URLs WHERE url = ?", (current_url, ))
                    row = cursor.fetchone()
                    url_id = row[0]
                    # If non-HTML url is not already in URLs, insert it
                    if crawled == 0:
                        cursor.execute("UPDATE URLs SET title = ?, description = ?, crawled = 1 WHERE id = ?", ("Non-HTML", content_type, url_id, ))
                        connection.commit()
                    continue

            encoding = response.encoding if  "charset=" in content_type else None
            page = BeautifulSoup(response.content, "html.parser", from_encoding=encoding)
            hyperlinks = page.select("a[href]")
            images = page.find_all("img")
            parse_links(args, current_url, hyperlinks)
            
            # Create graph for urls that current url connects to
            with lock:
                cursor.execute("SELECT id FROM URLs WHERE url = ? and crawled = 1", (current_url, ))
                # Check if url has already been crawled
                if cursor.fetchone() is not None:
                    # Skip url if already crawled
                    continue
                count[0] += 1
                if count[0] > args["max_urls"]:
                    print(f"Errors: {errors[0]}")
                    print("Crawl limit reached. Exiting...")
                    frontier.stop()
                    break
                
            # Get information on each page
            # Title, description, and word count
            indexed_page = index(args, page, current_url)
            valid_images = index_images(args, current_url, images)
            with lock:
                # Save images to db
                cursor.executemany("INSERT OR IGNORE INTO IMAGES (image, title, alt, source_url, context) VALUES (?, ?, ?, ?, ?)", valid_images)

                # Set url to have been crawled
                cursor.execute("SELECT id FROM URLs WHERE url = ?", (current_url, ))
                row = cursor.fetchone()
                if row:
                    url_id = row[0]
                
                # Store url information into db
                cursor.execute("UPDATE URLs SET title = ?, description = ?, word_count = ?, crawled = 1 WHERE id = ?", (indexed_page["title"], indexed_page["description"], len(indexed_page["filtered_words"]), url_id))

                # Store word in inverted index
                for word in indexed_page["filtered_words"]:
                    cursor.execute("INSERT OR IGNORE INTO WORDS (word) VALUES (?)", (word, ))

                    cursor.execute("SELECT id FROM WORDS WHERE word = ?", (word, ))
                    word_id = cursor.fetchone()[0]
                    
                    cursor.execute("INSERT INTO INVERTED_INDEX (word_id, page_id, frequency) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET frequency = excluded.frequency", (word_id, url_id, indexed_page["filtered_words"][word]))

                connection.commit()
        except SlowDown as e:
            print(f"Asked to slow down: {e}")
            frontier.pause(domain, url, e.wait)
        except Exception as e:
            print(f"Error: {e}")
        finally:
            if holding_domain:
                frontier.release(domain)
            frontier.done()

def spider_bot(connection, cursor):
    cursor.execute("SELECT url FROM URLs WHERE crawled = 0")
    starting_urls = [url[0] for url in cursor.fetchall()]
    if not starting_urls:
        starting_urls = [
            "https://en.wikipedia.org/wiki/Google",
            "https://www.bbc.com/news/world",
            "https://news.ycombinator.com/",
        ]
    for url in starting_urls:
        cursor.execute("INSERT OR IGNORE INTO URLs (url) VALUES (?)", (url, ))
    connection.commit()

    cursor.execute("SELECT url FROM URLs WHERE crawled = 0")
    frontier = Frontier()
    frontier.add(url for (url,) in cursor.fetchall())
    crawl_count = [0]
    page_id = [0]
    errors = [0]
    word_index = {}
    page_index = {}

    # Number of URLs to crawl
    # Feel free to change for your preference
    # Change number of crawlers to help crawl faster
    NUM_WORKERS = 20
    lock = threading.Lock()

    args = {
        "count": crawl_count,
        "max_urls": MAX_URLS,
        "lock": lock,
        "frontier": frontier,
        "word_index": word_index,
        "page_index": page_index,
        "page_id": page_id,
        "connection": connection,
        "cursor": cursor,
        "errors": errors,
        "robots": {},
    }

    download_nltk()
    with ThreadPoolExecutor(max_workers=NUM_WORKERS) as executor:
        for _ in range(NUM_WORKERS):
            executor.submit(crawl, args)

        print("All URLs have been crawled")

    # Rank pages and words
    ranking(connection, cursor)
    tf_idf(connection, cursor)
    combine_scores(connection, cursor)

def main():
    connection, cursor = db_connect()
    spider_bot(connection, cursor)
    connection.close()

if __name__ == "__main__":
    main()