import { useEffect } from 'react';

/** Names the browser tab, the history entry and bookmarks: "cats – Crust Search". */
export function useDocumentTitle(...parts: string[]) {
  const title = [...parts.filter(Boolean), 'Crust Search'].join(' – ');

  useEffect(() => {
    document.title = title;
  }, [title]);
}
