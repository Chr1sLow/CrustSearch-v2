# Crust Search

## About the project

Crust Search is a search engine that lets users browse the web in a clean and uncluttered way. A crawler builds a local index of web pages and images, and a web app searches it. The crawler indexes up to 10,000 pages per run by default, and the limit can be raised.

## Features

- Multi-threaded web crawler that follows `robots.txt` and waits 2 seconds between visits to the same site
- Search results ranked by matching words, TF-IDF and PageRank
- Search urls and images
- Pagination
- "I'm feeling lucky" button that opens a random page

## Installation

1. Clone the repo

```bash
git clone https://github.com/Chr1sLow/CrustSearch-v2
cd CrustSearch-v2
```

2. Install the necessary Python dependencies

```bash
pip install -r requirements.txt
```

## Usage

Run these commands from the main project folder.

1. Build the search index

```sh
python main.py
```

This crawls the web and saves the results to `search.db`. It can take hours at the default limit, so lower `MAX_URLS` in `main.py` (for example, to 50) for a first try. Let it finish, because pages are ranked at the end. Running it again continues from the pages it has not visited yet.

2. Run website locally

```sh
flask --app server/search_api run
```

3. Navigate to webpage

```sh
http://127.0.0.1:5000/
```

## Contributing
Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are greatly appreciated.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement". Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (git checkout -b feature/AmazingFeature)
3. Commit your Changes (git commit -m 'Add some AmazingFeature')
4. Push to the Branch (git push origin feature/AmazingFeature)
5. Open a Pull Request
