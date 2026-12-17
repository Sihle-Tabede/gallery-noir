import { useMemo, useState } from 'react';
import { STATUS_LABELS } from '../config/site';
import { capitalize } from '../lib/format';

const ALL = 'all';

/** Medium and availability filters for a list of artworks. */
export function useArtworkFilters(artworks, { defaultStatus = ALL } = {}) {
  const [medium, setMedium] = useState(ALL);
  const [status, setStatus] = useState(defaultStatus);

  const mediumOptions = useMemo(
    () => [
      { value: ALL, label: 'All media' },
      ...[...new Set(artworks.map((artwork) => artwork.category))].map((value) => ({ value, label: capitalize(value) })),
    ],
    [artworks],
  );

  const statusOptions = [
    { value: ALL, label: 'All' },
    { value: 'available', label: STATUS_LABELS.available },
    { value: 'sold', label: STATUS_LABELS.sold },
  ];

  const filtered = useMemo(
    () => artworks.filter((artwork) =>
      (medium === ALL || artwork.category === medium) && (status === ALL || artwork.status === status)),
    [artworks, medium, status],
  );

  return {
    filtered,
    medium: { label: 'Filter by medium', options: mediumOptions, value: medium, onChange: setMedium },
    status: { label: 'Filter by availability', options: statusOptions, value: status, onChange: setStatus },
    reset: () => {
      setMedium(ALL);
      setStatus(ALL);
    },
  };
}
