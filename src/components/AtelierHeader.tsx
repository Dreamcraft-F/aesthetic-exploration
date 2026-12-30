import { GALLERIES, type GalleryId } from '../data/galleries';

interface AtelierHeaderProps {
  activeId: GalleryId;
  onSelect: (id: GalleryId) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function AtelierHeader({
  activeId,
  onSelect,
  theme,
  onToggleTheme,
}: AtelierHeaderProps) {
  return (
    <header className="at-header">
      <div className="at-header-inner">
        <button
          type="button"
          className="at-brand"
          onClick={() => onSelect('light')}
          aria-label="返回光影主展厅"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="1.5" y="1.5" width="13" height="13" stroke="currentColor" strokeWidth="1.2" />
            <line x1="1.5" y1="14.5" x2="14.5" y2="1.5" stroke="currentColor" strokeWidth="1" opacity="0.45" />
            <circle cx="11" cy="5" r="1.5" fill="var(--g-accent)" />
          </svg>
          <span>ATELIER</span>
        </button>

        <nav className="at-nav" aria-label="展厅导航">
          {GALLERIES.map((g) => (
            <button
              key={g.id}
              type="button"
              className="at-nav-link"
              data-active={g.id === activeId}
              onClick={() => onSelect(g.id)}
            >
              {g.navLabel}
            </button>
          ))}

          <button
            type="button"
            className="at-theme-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切换至白墙展厅' : '切换至暗厅'}
            title={theme === 'dark' ? '切换至白墙展厅' : '切换至暗厅'}
          >
            {theme === 'dark' ? (
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.2" />
                <path
                  d="M8 2V3.4M8 12.6V14M2 8H3.4M12.6 8H14M3.8 3.8L4.8 4.8M11.2 11.2L12.2 12.2M12.2 3.8L11.2 4.8M4.8 11.2L3.8 12.2"
                  stroke="currentColor"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M12.8 9.8A5.2 5.2 0 0 1 6.2 3.2a5.4 5.4 0 1 0 6.6 6.6Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
