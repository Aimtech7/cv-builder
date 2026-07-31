/**
 * Print utility to trigger browser print dialog for resume printing.
 * Uses print styles defined in index.css for .resume-container and #print-area.
 */
export function printResume(filename = 'Resume') {
  const originalTitle = document.title;
  if (filename) {
    // Sanitize title for file save name suggestion in browser PDF save dialog
    const cleanTitle = filename.replace(/[^a-zA-Z0-9_\- ]/g, '').trim().replace(/\s+/g, '_');
    if (cleanTitle) {
      document.title = cleanTitle;
    }
  }

  // Trigger browser print dialog
  window.print();

  // Restore original document title after brief delay
  setTimeout(() => {
    document.title = originalTitle;
  }, 1000);
}
