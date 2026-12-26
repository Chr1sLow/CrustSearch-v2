import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useSearchResults } from '../../../api/search.ts';
import { ErrorMessage } from '../../../components/ErrorMessage/ErrorMessage.tsx';
import { NoResults } from '../../../components/NoResults/NoResults.tsx';
import { Pagination } from '../../../components/Pagination/Pagination.tsx';
import { ResultsLayout } from '../../../components/ResultsLayout/ResultsLayout.tsx';
import { Spinner } from '../../../components/Spinner/Spinner.tsx';
import { resultsUrl } from '../../../lib/resultsUrl.ts';
import { useDocumentTitle } from '../../../lib/useDocumentTitle.ts';
import { useResultsParams } from '../../../lib/useResultsParams.ts';
import { SearchResultList } from '../SearchResultList/SearchResultList.tsx';

export function SearchPage() {
  const { search, page } = useResultsParams();
  const navigate = useNavigate();
  useDocumentTitle(search);
  const { data, error, isFetching, refetch } = useSearchResults(search, page);
  const shownPage = data?.page;

  // Go back to the top once another page or search is on screen.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [search, shownPage]);

  if (error && !isFetching) {
    return (
      <ResultsLayout search={search}>
        <ErrorMessage message={error.message} onRetry={() => void refetch()} />
      </ResultsLayout>
    );
  }
  if (!data) {
    return (
      <ResultsLayout search={search}>
        <Spinner label="Loading results" />
      </ResultsLayout>
    );
  }
  if (data.pageCount === 0) {
    return (
      <ResultsLayout search={search}>
        <NoResults search={search} />
      </ResultsLayout>
    );
  }
  if (page > data.pageCount) return <Navigate replace to={resultsUrl('/search', search, data.pageCount)} />;

  return (
    <ResultsLayout search={search}>
      <SearchResultList results={data.results} />
      <Pagination
        page={data.page}
        pageCount={data.pageCount}
        onChange={(next) => void navigate(resultsUrl('/search', search, next))}
      />
    </ResultsLayout>
  );
}
