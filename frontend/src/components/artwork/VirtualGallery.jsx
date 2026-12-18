import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Image, OrbitControls, ScrollControls, useScroll } from '@react-three/drei';
import { X } from 'lucide-react';
import { site } from '../../config/site';
import styles from './VirtualGallery.module.css';

// The room uses the site's deep tone; WebGL needs a concrete colour, so read the token.
const roomColour = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--deep').trim() || '#141414';

const SPACING = 8;

function GalleryWall({ artworks }) {
  const scroll = useScroll();
  const group = useRef();

  useFrame(() => {
    if (group.current) group.current.position.x = -scroll.offset * SPACING * (artworks.length - 1);
  });

  return (
    <group ref={group}>
      {artworks.map((artwork, index) => (
        <Image key={artwork.slug} url={artwork.image} position={[index * SPACING, 0, 0]} scale={[4, 5, 1]} />
      ))}
    </group>
  );
}

/** Full-screen 3D walk-through of the collection. Loaded lazily: it pulls in three.js. */
export function VirtualGallery({ artworks, onClose }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [onClose]);

  return (
    <div className={`tone-deep ${styles.room}`} role="dialog" aria-modal="true" aria-label="Virtual viewing room">
      <div className={styles.topBar}>
        <p className="label">{site.name} · Viewing room</p>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close viewing room">
          <X className="icon" aria-hidden="true" />
        </button>
      </div>
      <Canvas camera={{ position: [0, 0, 10], fov: 70 }}>
        <color attach="background" args={[roomColour()]} />
        <ambientLight intensity={0.6} />
        <Suspense fallback={null}>
          <ScrollControls pages={Math.max(2, Math.ceil(artworks.length / 3))} damping={0.15}>
            <GalleryWall artworks={artworks} />
          </ScrollControls>
          <OrbitControls enableZoom enablePan={false} />
          <Environment preset="city" />
        </Suspense>
      </Canvas>
      <p className={styles.hint}>Scroll to walk · Drag to look around · Pinch or wheel to zoom</p>
    </div>
  );
}
