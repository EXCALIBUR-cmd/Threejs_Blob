import * as THREE from 'three';
import vertexShader from './Shaders/vertexShader.glsl?raw'
import fragmentShader from './Shaders/fragmentShader.glsl?raw';
import gsap from "gsap";
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

// Debug Three.js import
console.log('Three.js imported successfully');
console.log('Vertex shader imported:', vertexShader);
console.log('Fragment shader imported:', fragmentShader);

// Store references for HMR
let mesh, material, geometry;

// Get the canvas element
const canvas = document.getElementById('canvasleft');
console.log('Canvas element found:', canvas);

// Check WebGL support using a temporary canvas
const tempCanvas = document.createElement('canvas');
const gl = tempCanvas.getContext('webgl') || tempCanvas.getContext('experimental-webgl');
if (!gl) {
  console.error('WebGL not supported');
  document.body.innerHTML = '<h1>WebGL not supported</h1>';
} else {
  console.log('WebGL is supported');
}

// Set renderer size to window size
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
console.log('Renderer created and sized');

// Create a scene
const scene = new THREE.Scene();
console.log('Scene created');

// Create a camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.z = 3;

console.log('Camera created and positioned');
camera.lookAt(0, 0.0, 0);
// Create shader material
try {
  material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColorChange:{
value:0,
      }
    }
  });
  
  // Add error handling
  material.onBeforeCompile = (shader) => {
    console.log('Vertex shader:', shader.vertexShader);
    console.log('Fragment shader:', shader.fragmentShader);
  };
  
  material.onError = (error) => {
    console.error('Shader compilation error:', error);
  };
  
  console.log('Shader material created successfully');
} catch (error) {
  console.error('Material creation error:', error);
}

// Create icosahedron geometry
geometry = new THREE.IcosahedronGeometry(2, 50, 50);

// Create mesh
mesh = new THREE.Mesh(geometry, material);
mesh.position.y = -2.5; // Position structure lower than center

scene.add(mesh);
console.log('Mesh created and added to scene');

// Scroll-driven animation for mesh position
gsap.timeline({
  scrollTrigger: {
    trigger: '.landing',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    
  }
}).to(mesh.position, {
  y: 0,
  z:-2,
  ease: 'power2.inOut'
}, "a")
.to(material.uniforms.uColorChange,{
  value:1,
  duration: 1,
  ease: 'linear'
}, "a")
.to(".landing h1" , {
  opacity: 0,
  
}, "a")
.to(".landing p" , {
  opacity: 1,
  
},)

// Handle resizing
window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
});

// Animation loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
material.uniforms.uTime.value = clock.getElapsedTime();

  renderer.render(scene, camera);
}

console.log('Starting animation loop...');
animate();
console.log('Animation loop started');

// Hot Module Replacement (HMR) for shader updates
if (import.meta.hot) {
  import.meta.hot.accept(['./Shaders/vertexShader.glsl?raw', './Shaders/fragmentShader.glsl?raw'], (newModules) => {
    if (newModules) {
      console.log('Shader files updated, reloading material...');
      
      // Remove old mesh from scene
      scene.remove(mesh);
      
      // Dispose of old material and geometry
      if (material) material.dispose();
      if (geometry) geometry.dispose();
      
        // Create new material with updated shaders
        try {
          material = new THREE.ShaderMaterial({
            vertexShader: newModules[0].default || newModules[0],
            fragmentShader: newModules[1].default || newModules[1],
            wireframe: true,
    uniforms: {
      uTime: { value: 0 },
      uColorChange: { value: 0 }
    }
          });
        
        // Add error handling
        material.onBeforeCompile = (shader) => {
          console.log('Updated vertex shader:', shader.vertexShader);
          console.log('Updated fragment shader:', shader.fragmentShader);
        };
        
        material.onError = (error) => {
          console.error('Shader compilation error:', error);
        };
        
        // Create new mesh with updated material
        mesh = new THREE.Mesh(geometry, material);
        mesh.position.y = -2.5; // Position structure lower than center
        scene.add(mesh);
        
        console.log('Shader material updated successfully!');
      } catch (error) {
        console.error('Failed to update shader material:', error);
      }
    }
  });
}