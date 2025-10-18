import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

const WaveBackground: React.FC<{ color?: string }> = ({ color = '#000BDF' }) => {
    const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
        if (!mountRef.current) return;

    // 创建场景
        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
        camera.position.z = 1;

    // 创建渲染器
        const renderer = new THREE.WebGLRenderer({ antialias: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.domElement.style.position = 'fixed';
        renderer.domElement.style.top = '0';
        renderer.domElement.style.left = '0';
        renderer.domElement.style.zIndex = '-1';
    renderer.domElement.style.pointerEvents = 'none';
        
    // 清理旧元素
        while (mountRef.current.firstChild) {
            mountRef.current.removeChild(mountRef.current.firstChild);
        }
        mountRef.current.appendChild(renderer.domElement);

    // 着色器
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
            uColor: { value: new THREE.Color(color) }
      },
      vertexShader: `
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        
        // 噪声函数
        float random(vec2 st) {
          return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
        }
        
        float noise(vec2 st) {
          vec2 i = floor(st);
          vec2 f = fract(st);
          float a = random(i);
          float b = random(i + vec2(1.0, 0.0));
          float c = random(i + vec2(0.0, 1.0));
          float d = random(i + vec2(1.0, 1.0));
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
        }
        
        void main() {
          vec2 uv = gl_FragCoord.xy / vec2(1920.0, 1080.0);
          uv.x *= 1920.0 / 1080.0;
          
          // 慢速横向移动
          float scrollOffset = uTime * 0.1;
          uv.x += scrollOffset;
          
          // 创建柔和的雪山轮廓 - 使用多层噪声
          float mountain1 = noise(uv * vec2(2.0, 4.0) + vec2(uTime * 0.02, 0.0)) * 0.5 + 0.3;
          float mountain2 = noise(uv * vec2(3.0, 5.0) + vec2(uTime * 0.03, 0.0)) * 0.6 + 0.5;
          float mountain3 = noise(uv * vec2(4.0, 6.0) + vec2(uTime * 0.025, 0.0)) * 0.4 + 0.7;
          float mountain4 = noise(uv * vec2(2.5, 7.0) + vec2(uTime * 0.035, 0.0)) * 0.7 + 0.2;
          
          // 添加柔和的波形
          float wave1 = sin(uv.x * 3.0 + uTime * 0.05) * 0.1;
          float wave2 = sin(uv.x * 5.0 - uTime * 0.08) * 0.08;
          float wave3 = sin(uv.x * 4.0 + uTime * 0.06) * 0.12;
          
          // 组合山脉高度 - 创建柔和的山峰
          float height1 = mountain1 + wave1;
          float height2 = mountain2 + wave2;
          float height3 = mountain3 + wave3;
          float height4 = mountain4 + wave1 * 0.5;
          
          // 创建柔和的雪线
          float lineWidth = 0.015;
          float line1 = 1.0 - smoothstep(0.0, lineWidth, abs(uv.y - height1));
          float line2 = 1.0 - smoothstep(0.0, lineWidth, abs(uv.y - height2));
          float line3 = 1.0 - smoothstep(0.0, lineWidth, abs(uv.y - height3));
          float line4 = 1.0 - smoothstep(0.0, lineWidth, abs(uv.y - height4));
          
          // 添加更多雪线层次
          float line5 = 1.0 - smoothstep(0.0, lineWidth * 0.8, abs(uv.y - (height1 + 0.1)));
          float line6 = 1.0 - smoothstep(0.0, lineWidth * 0.6, abs(uv.y - (height2 + 0.15)));
          float line7 = 1.0 - smoothstep(0.0, lineWidth * 0.7, abs(uv.y - (height3 + 0.12)));
          
          // 组合所有雪线
          float totalLines = line1 + line2 + line3 + line4 + line5 + line6 + line7;
          totalLines = clamp(totalLines, 0.0, 1.0);
          
          // 重新添加纹理和风格效果
          float grain = random(floor(gl_FragCoord.xy / 3.0) + uTime * 10.0) * 0.15;
          float scanlines = sin(uv.y * 500.0) * 0.08 + 0.92;
          float dynamicNoise = noise(uv * 50.0 + uTime * 5.0) * 0.1;
          
          // 组合所有纹理效果
          float totalTexture = totalLines + grain + dynamicNoise;
          totalTexture = clamp(totalTexture, 0.0, 1.0);
          
          // 蓝色背景占主导 + 白色雪线
          vec3 backgroundColor = vec3(0.0, 0.05, 0.87);
          vec3 snowColor = uColor;
          
          // 最终颜色 - 重新加入扫描线和颗粒感
          vec3 finalColor = mix(backgroundColor, snowColor, totalTexture * scanlines);
          
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `
    });

    // 创建网格
    const geometry = new THREE.PlaneGeometry(2, 2);
        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        // 动画循环
    const clock = new THREE.Clock();
        const animate = () => {
      requestAnimationFrame(animate);
      material.uniforms.uTime.value = clock.getElapsedTime();
            renderer.render(scene, camera);
        };
        animate();

        // 清理函数
        return () => {
            renderer.dispose();
            geometry.dispose();
            material.dispose();
      if (mountRef.current && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
        };
    }, [color]); 

  return <div ref={mountRef} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%' }} />;
};

export default WaveBackground;