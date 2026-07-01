import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Image, Environment, ScrollControls, useScroll } from '@react-three/drei';
import { X } from 'lucide-react';
import styles from '../../styles/ui/VirtualGallery.module.css';

function GalleryImages({ artworks }) {
  const scroll = useScroll();
  const group = useRef();

  useFrame(() => {
    // Scroll through gallery
    const progress = scroll.offset;
    group.current.position.x = -progress * 40;
  });

  return (
    <group ref={group} position={[0, 0, 0]}>
      {artworks.map((art, i) => (
        <Image
          key={i}
          url={art.image}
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
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={styles.virtualGallery}>
      <button className={styles.closeButton} onClick={onClose}>
        <X size={24} />
      </button>
      {isLoading ? (
        <div className={styles.loading}>
          <p>Loading virtual gallery...</p>
          <div className={styles.spinner} />
        </div>
      ) : (
        <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
          <color attach="background" args={['#0d0d0d']} />
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
          <pointLight position={[-10, -10, -10]} />
          <ScrollControls pages={Math.ceil(artworks.length / 4)} damping={0.1}>
            <GalleryImages artworks={artworks} />
            <OrbitControls enableZoom={true} />
          </ScrollControls>
          <Environment preset="city" />
        </Canvas>
      )}
      <div className={styles.instructions}>
        <p>Scroll to navigate · Drag to rotate · Zoom to explore</p>
      </div>
    </div>
  );
}