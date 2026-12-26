// What the API returns. Used by both the server and the client.

export interface SearchResult {
  title: string;
  url: string;
  description: string;
}

/** GET /api/search?search=&page= */
export interface SearchResponse {
  results: SearchResult[];
  page: number;
  pageCount: number;
}

export interface ImageResult {
  image: string;
  alt: string;
  /** The page the image was found on. */
  sourceUrl: string;
}

/** GET /api/images?search=&page= */
export interface ImagesResponse {
  images: ImageResult[];
  page: number;
  hasMore: boolean;
}

/** Body of every 4xx and 5xx response. */
export interface ApiError {
  error: string;
}
