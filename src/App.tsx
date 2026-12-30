import { useEffect, useState } from 'react';
import { AtelierHeader } from './components/AtelierHeader';
import { GALLERIES, type GalleryId } from './data/galleries';
import { PhysicsHall } from './galleries/alive-physics/PhysicsHall';
import { CompositionHall } from './galleries/composition-tension/CompositionHall';
import { FormHall } from './galleries/form-metaphor/FormHall';
import { LightMaterialHall } from './galleries/light-material/LightMaterialHall';
import { TasteHall } from './galleries/taste-cliche/TasteHall';

function readGalleryFromHash(): GalleryId {
  const hash = window.location.hash.replace(/^#/, '') as GalleryId;
  if (GALLERIES.some((g) => g.id === hash)) {
    return hash;
  }
  return 'light';
}

export function App() {
  const [activeId, setActiveId] = useState<GalleryId>(readGalleryFromHash);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-gallery-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => setActiveId(readGalleryFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const handleSelect = (id: GalleryId) => {
    setActiveId(id);
    window.history.replaceState(null, '', `#${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeGallery = GALLERIES.find((g) => g.id === activeId) ?? GALLERIES[0];

  return (
    <>
      <AtelierHeader
        activeId={activeId}
        onSelect={handleSelect}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      <main className="at-main">
        {activeGallery.id === 'light' && <LightMaterialHall theme={theme} />}
        {activeGallery.id === 'composition' && <CompositionHall theme={theme} />}
        {activeGallery.id === 'physics' && <PhysicsHall theme={theme} />}
        {activeGallery.id === 'form' && <FormHall theme={theme} />}
        {activeGallery.id === 'taste' && <TasteHall />}
      </main>

      <footer className="at-footer">
        <div className="at-footer-inner">
          <span>ATELIER · 数字美学实验馆</span>
          <span>
            {activeGallery.num} / 05 · {activeGallery.title}
          </span>
        </div>
      </footer>
    </>
  );
}

export default App;
