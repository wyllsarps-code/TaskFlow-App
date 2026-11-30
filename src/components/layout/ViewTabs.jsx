import { useRef } from 'react';
import { VIEW_OPTIONS, VIEW_PANEL_ID, getViewTabId } from '../../utils/constants.js';
import styles from './ViewTabs.module.css';

/**
 * Today / Upcoming / All / Completed, using the ARIA tabs pattern:
 * - Tab moves into the tab list once (to the selected tab), then on to the content.
 * - Arrow keys, Home and End move between tabs.
 */
export function ViewTabs({ view, counts, onChange }) {
  const tabRefs = useRef({});

  function handleKeyDown(event) {
    const index = VIEW_OPTIONS.findIndex((option) => option.value === view);
    const last = VIEW_OPTIONS.length - 1;
    const nextIndex = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];

    if (nextIndex === undefined) return;
    event.preventDefault();
    const nextView = VIEW_OPTIONS[nextIndex].value;
    onChange(nextView);
    tabRefs.current[nextView]?.focus();
  }

  return (
    <nav aria-label="Views">
      <div role="tablist" aria-label="Task views" className={styles.tabs} onKeyDown={handleKeyDown}>
        {VIEW_OPTIONS.map(({ value, label }) => {
          const selected = value === view;
          return (
            <button
              key={value}
              ref={(el) => (tabRefs.current[value] = el)}
              id={getViewTabId(value)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={VIEW_PANEL_ID}
              // Roving tabindex: only the selected tab is in the Tab order.
              tabIndex={selected ? 0 : -1}
              className={styles.tab}
              onClick={() => onChange(value)}
            >
              {label}
              <span className={styles.count}>{counts[value]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
