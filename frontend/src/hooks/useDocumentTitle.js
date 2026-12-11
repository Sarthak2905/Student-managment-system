// hooks/useDocumentTitle.js
// Sets the browser tab title for each page.
import { useEffect } from 'react';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · EduManage` : 'EduManage';
  }, [title]);
}
