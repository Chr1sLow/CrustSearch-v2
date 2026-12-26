import { useImageResults } from '../../../api/search.ts';
import { ErrorMessage } from '../../../components/ErrorMessage/ErrorMessage.tsx';
import { NoResults } from '../../../components/NoResults/NoResults.tsx';
import { ResultsLayout } from '../../../components/ResultsLayout/ResultsLayout.tsx';
import { Spinner } from '../../../components/Spinner/Spinner.tsx';
import { useDocumentTitle } from '../../../lib/useDocumentTitle.ts';
import { useResultsParams } from '../../../lib/useResultsParams.ts';
import { ImageGrid } from '../ImageGrid/ImageGrid.tsx';
import { LoadMoreTrigger } from '../LoadMoreTrigger/LoadMoreTrigger.tsx';

export function ImagesPage() {
  const { search } = useResultsParams();
  const { data, error, isFetching, hasNextPage, fetchNextPage } = useImageResults(search);
  useDocumentTitle(search, 'Images');
  const images = data?.pages.flatMap((page) => page.images) ?? [];

  return (
    <ResultsLayout search={search}>
      <ImageGrid images={images} />
      {data && images.length === 0 && <NoResults search={search} />}
      {isFetching && <Spinner label="Loading images" />}
      {error && !isFetching && <ErrorMessage message={error.message} onRetry={() => void fetchNextPage()} />}
      {hasNextPage && !isFetching && !error && <LoadMoreTrigger onVisible={() => void fetchNextPage()} />}
    </ResultsLayout>
  );
}
