# Crust Search

## About the project

Crust Search is a search engine that lets users browse the web in a clean and uncluttered way. A Python crawler builds a local index of web pages and images, and a React website with a Node API searches it. The crawler indexes up to 10,000 pages per run by default, and the limit can be raised.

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

2. Install the necessary Python dependencies for the crawler

```bash
pip install -r requirements.txt
```

3. For the website, install [Docker](https://www.docker.com/), or [Node.js](https://nodejs.org/) 22.22 or newer

## Usage

Run these commands from the main project folder.

1. Build the search index

```sh
python main.py
```

This crawls the web and saves the results to `search.db`. It can take hours at the default limit, so for a first try, create a `.env` file in this folder with a lower limit, such as `URLS_TO_PARSE=50`. Let it finish, because pages are ranked at the end. Running it again continues from the pages it has not visited yet.

2. Run website locally with Docker

```sh
docker compose up
```

Or without Docker:

```sh
npm install
npm run dev
```

3. Navigate to webpage

```sh
http://localhost:5173/
```

## Development

| Folder | What it is |
|---|---|
| `main.py`, `indexing/`, `ranking/` | The crawler (Python). It writes `search.db`. |
| `server/` | The API (Node, Fastify, TypeScript). It reads `search.db`. |
| `client/` | The website (React, Vite, TypeScript, SCSS). Colors and spacing are in `client/src/styles/tokens.scss`. |
| `shared/` | The types that the API and the website both use |

Run the checks from the main project folder:

```sh
npm test
npm run typecheck
npm run build
```

## Contributing
Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are greatly appreciated.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement". Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (git checkout -b feature/AmazingFeature)
3. Commit your Changes (git commit -m 'Add some AmazingFeature')
4. Push to the Branch (git push origin feature/AmazingFeature)
5. Open a Pull Request
