"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import type { Material, Object3D } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

interface ProjectModelViewerProps {
  modelUrl: string;
  posterUrl?: string;
  label: string;
}

const ROTATION_SPEED = 0.6; // radianos por segundo
const MODEL_SIZE = 1.6; // maior lado do modelo depois de ajustado

function supportsWebGL2() {
  return typeof window !== "undefined" && typeof window.WebGL2RenderingContext !== "undefined";
}

/** Libera geometrias, materiais e texturas da memória de vídeo. */
function disposeObject(root: Object3D) {
  root.traverse((child) => {
    if (!(child instanceof Mesh)) return;

    child.geometry.dispose();

    const materials: Material[] = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof Texture) value.dispose();
      }
      material.dispose();
    }
  });
}

export default function ProjectModelViewer({ modelUrl, posterUrl, label }: ProjectModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  // Este componente só roda no navegador (dynamic com ssr: false).
  const [webglSupported] = useState(supportsWebGL2);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !webglSupported) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // sem WebGL: a imagem de espera continua aparecendo
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.domElement.className = "absolute inset-0 size-full";
    container.appendChild(renderer.domElement);

    const scene = new Scene();

    // Ambiente simulado: dá reflexos realistas aos materiais PBR.
    const pmrem = new PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;

    // Luz azul de contorno, na identidade do site.
    const rimLight = new DirectionalLight(new Color("#4fc3ff"), 2.5);
    rimLight.position.set(-2, 1.5, -2);
    scene.add(rimLight);

    const camera = new PerspectiveCamera(30, 1, 0.01, 100);
    camera.position.set(0, 0.15, 3.2);
    camera.lookAt(0, 0, 0);

    const pivot = new Group();
    pivot.rotation.x = 0.12; // leve inclinação, estilo ícone de memory card
    scene.add(pivot);

    const render = () => renderer.render(scene, camera);

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = container;
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    let disposed = false;
    let model: Object3D | null = null;

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) {
          disposeObject(gltf.scene);
          return;
        }

        model = gltf.scene;

        // Centraliza na origem e ajusta o tamanho, seja qual for a escala original.
        const box = new Box3().setFromObject(model);
        const size = box.getSize(new Vector3());
        const center = box.getCenter(new Vector3());
        const scale = MODEL_SIZE / Math.max(size.x, size.y, size.z);
        model.scale.setScalar(scale);
        model.position.copy(center).multiplyScalar(-scale);

        pivot.add(model);
        setStatus("ready");
        render();
      },
      undefined,
      () => {
        if (!disposed) setStatus("error");
      },
    );

    if (!reduceMotion) {
      let last: number | null = null;
      renderer.setAnimationLoop((time) => {
        const delta = last === null ? 0 : (time - last) / 1000;
        last = time;
        pivot.rotation.y += delta * ROTATION_SPEED;
        render();
      });
    }

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      if (model) disposeObject(model);
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [modelUrl, webglSupported]);

  const showPlaceholder = status !== "ready";

  return (
    <div ref={containerRef} role="img" aria-label={label} className="relative aspect-square w-48 md:w-64">
      {posterUrl ? (
        <Image
          src={posterUrl}
          alt=""
          aria-hidden="true"
          fill
          sizes="256px"
          className={`object-contain transition-opacity duration-500 ${
            showPlaceholder ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        showPlaceholder && (
          <span
            aria-hidden="true"
            className="absolute inset-0 m-auto size-6 rotate-45 animate-pulse border border-sky-300/60"
          />
        )
      )}
    </div>
  );
}