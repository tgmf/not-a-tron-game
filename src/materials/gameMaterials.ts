import * as THREE from 'three'

export const createWallMaterial = (): THREE.ShaderMaterial => {
  const vertexShader = `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `

  const fragmentShader = `
        varying vec2 vUv;
        void main() {
            vec4 bottomColor = vec4(0.5, 0.0, 0.5, 1.0); // Deep purple
            vec4 topColor = vec4(0.5, 0.0, 0.5, 0.0); // Transparent purple
            gl_FragColor = mix(bottomColor, topColor, vUv.y);
        }
    `

  return new THREE.ShaderMaterial({
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    transparent: true,
    side: THREE.DoubleSide
  })
}

export const createTrailMaterials = (playerColor: THREE.Color) => {
  const deeperColor = new THREE.Color(
    Math.pow(playerColor.r, 1.5),
    Math.pow(playerColor.g, 1.5),
    Math.pow(playerColor.b, 1.5)
  )

  const activeSegmentMaterial = new THREE.ShaderMaterial({
    uniforms: {
      playerColor: { value: deeperColor },
      trailLength: { value: 1.0 }
    },
    vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
    fragmentShader: `
            uniform vec3 playerColor;
            uniform float trailLength;
            varying vec2 vUv;
            void main() {
                float gradientStart = 3.0 / trailLength; // White area length
                float t = smoothstep(0.0, gradientStart, vUv.x);
                vec3 color = mix(vec3(1.0), playerColor, t);
                float alpha = mix(1.0, 0.7, t); // Adjust for desired transparency
                gl_FragColor = vec4(color, alpha);
            }
        `,
    transparent: true,
    side: THREE.DoubleSide
  })

  const inactiveSegmentMaterial = new THREE.ShaderMaterial({
    uniforms: {
      playerColor: { value: deeperColor }
    },
    vertexShader: `
        void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,
    fragmentShader: `
        uniform vec3 playerColor;
        void main() {
            gl_FragColor = vec4(playerColor, 0.7); // Adjust alpha for desired transparency
        }
    `,
    transparent: true,
    side: THREE.DoubleSide
  })

  const glowMaterial = new THREE.ShaderMaterial({
    uniforms: {
      playerColor: { value: playerColor },
      time: { value: 0 },
      trailLength: { value: 1.0 }
    },
    vertexShader: `
        varying vec3 vPosition;
        uniform float trailLength;
        void main() {
            vPosition = position;
            vPosition.x /= trailLength; // Normalize x-position along trail length
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,
    fragmentShader: `
        uniform vec3 playerColor;
        uniform float time;
        varying vec3 vPosition;
        void main() {
            float edgeGlow = 1.0 - smoothstep(0.0, 0.5, abs(vPosition.y)) * 
                             smoothstep(0.0, 0.5, abs(vPosition.z));
            float pulse = sin(time * 2.0) * 0.5 + 0.5;
            vec3 color = playerColor * (edgeGlow + pulse * 0.5);
            float alpha = edgeGlow * 0.5;
            gl_FragColor = vec4(color, alpha);
        }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  })

  return { activeSegmentMaterial, inactiveSegmentMaterial, glowMaterial }
}

export const createPlayerMaterial = (color: number): THREE.MeshPhongMaterial => {
  return new THREE.MeshPhongMaterial({
    color: color,
    emissive: 0x000000,
    emissiveIntensity: 0
  })
}
