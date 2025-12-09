import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

export default function GalaxyBackground() {
    const mountRef = useRef(null);

    useEffect(() => {
        const currentMount = mountRef.current;
        if (!currentMount) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        camera.position.z = 10;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);

        const floatingObjects = [];
        const objectCount = 100;

        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(
            'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f4ccd0204f94b51799d328/947432722_2IconographyIcons.png',
            (texture) => {
                const material = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.8 });
                
                for (let i = 0; i < objectCount; i++) {
                    const sprite = new THREE.Sprite(material);
                    
                    sprite.position.x = (Math.random() - 0.5) * 30;
                    sprite.position.y = (Math.random() - 0.5) * 30;
                    sprite.position.z = (Math.random() - 0.5) * 30;
                    
                    const scale = Math.random() * 0.4 + 0.2;
                    sprite.scale.set(scale, scale, 1);

                    sprite.velocity = new THREE.Vector3(
                        (Math.random() - 0.5) * 0.004,
                        (Math.random() - 0.5) * 0.004,
                        Math.random() * 0.008 + 0.004
                    );

                    scene.add(sprite);
                    floatingObjects.push(sprite);
                }
            }
        );

        const handleResize = () => {
            if (!currentMount) return;
            camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        };
        window.addEventListener('resize', handleResize);

        let animationFrameId;
        const animate = () => {
            floatingObjects.forEach(obj => {
                obj.position.add(obj.velocity);

                if (obj.position.z > camera.position.z) {
                    obj.position.z = -15;
                    obj.position.x = (Math.random() - 0.5) * 30;
                    obj.position.y = (Math.random() - 0.5) * 30;
                }
            });
            renderer.render(scene, camera);
            animationFrameId = requestAnimationFrame(animate);
        };
        animate();

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
            if (renderer.domElement && currentMount.contains(renderer.domElement)) {
                currentMount.removeChild(renderer.domElement);
            }
            scene.traverse(object => {
                if (object.geometry) object.geometry.dispose();
                if (object.material) {
                     if (Array.isArray(object.material)) {
                        object.material.forEach(material => material.dispose());
                    } else {
                        object.material.dispose();
                    }
                }
            });
            renderer.dispose();
        };
    }, []);

    return <div ref={mountRef} className="absolute inset-0 z-0" />;
}