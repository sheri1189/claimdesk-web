'use client';
import dynamic from 'next/dynamic';

export const SceneHero = dynamic(() => import('./Scene3D').then((m) => m.HeroScene), { ssr: false });
export const SceneGlobe = dynamic(() => import('./Scene3D').then((m) => m.GlobeScene), { ssr: false });
