// Screen readers read out any text that changes inside an aria-live region.
// It must already be on the page before the text changes, so we always render it.
export function LiveRegion({ message }) {
  return (
    <div role="status" aria-live="polite" className="visually-hidden">
      {message}
    </div>
  );
}
