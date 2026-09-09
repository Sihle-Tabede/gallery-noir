import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Image, Environment, ScrollControls, useScroll } from '@react-three/drei';
import { X } from 'lucide-react';
import { toMediaUrl } from '../../api/client';
import styles from '../../styles/ui/VirtualGallery.module.css';

function GalleryImages({ artworks }) {
  const scroll = useScroll();
  const group = useRef();

  useFrame(() => {
    if (group.current) group.current.position.x = -scroll.offset * 40;
  });

  return (
    <group ref={group} position={[0, 0, 0]}>
      {artworks.map((art, i) => (
        <Image
          key={art.slug || i}
          url={toMediaUrl(art.image)}
          position={[i * 8, 0, 0]}
          scale={[4, 4, 1]}
          transparent
          opacity={1}
        />
      ))}
    </group>
  );
}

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
    <div className={styles.virtualGallery}>
      <div className={styles.galleryLabel}>Gallery Noir · Digital viewing room</div>
      <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close virtual gallery">
        <X size={24} />
      </button>
      <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
        <color attach="background" args={['#1b1d19']} />
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
        <pointLight position={[-10, -10, -10]} />
        <Suspense fallback={null}>
          <ScrollControls pages={Math.max(2, Math.ceil(artworks.length / 4))} damping={0.12}>
            <GalleryImages artworks={artworks} />
            <OrbitControls enableZoom />
          </ScrollControls>
          <Environment preset="city" />
        </Suspense>
      </Canvas>
      <div className={styles.instructions}>
        <p>Scroll to navigate · Drag to rotate · Zoom to explore</p>
      </div>
    </div>
  );
}
