import * as THREE from 'three'
import * as dat from 'lil-gui'
import gsap from 'gsap'

/**
 * Debug GUI
 */
const gui = new dat.GUI()
const parameters = {
    materialColor: '#ffeded',
    particleSizes: 0.03,
    particleOpacity: 0.8,
    objectsDistance: 4,
    rotationSpeedX: 0.1,
    rotationSpeedY: 0.12,
    lightIntensity: 1
}

/**
 * Canvas & Scene
 */
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()

/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader()
const gradientTexture = textureLoader.load('textures/gradients/3.jpg')
gradientTexture.magFilter = THREE.NearestFilter

/**
 * Material
 */
const material = new THREE.MeshToonMaterial({
    color: parameters.materialColor,
    gradientMap: gradientTexture
})

/**
 * Objects
 */
const objectsDistance = parameters.objectsDistance

const mesh1 = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.4, 16, 60),
    material
)
const mesh2 = new THREE.Mesh(
    new THREE.ConeGeometry(1, 2, 32),
    material
)
const mesh3 = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.35, 100, 16),
    material
)
const mesh4 = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 32),
    material
)
const mesh5 = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 0),
    material
)

mesh1.position.set(2, -objectsDistance * 0, 0)
mesh2.position.set(-2, -objectsDistance * 1, 0)
mesh3.position.set(2, -objectsDistance * 2, 0)
mesh4.position.set(-2, -objectsDistance * 3, 0)
mesh5.position.set(2, -objectsDistance * 4, 0)

const sectionMeshes = [mesh1, mesh2, mesh3, mesh4, mesh5]
scene.add(mesh1, mesh2, mesh3, mesh4, mesh5)

/**
 * Improved Particles
 */
const particlesCount = 500
const particlePositions = new Float32Array(particlesCount * 3)
const particleSizes = new Float32Array(particlesCount)
const particleAlphas = new Float32Array(particlesCount)

for (let i = 0; i < particlesCount; i++) {
    particlePositions[i * 3 + 0] = (Math.random() - 0.5) * 10
    particlePositions[i * 3 + 1] = -Math.random() * objectsDistance * sectionMeshes.length
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 10
    particleSizes[i] = Math.random() * 0.05 + 0.01
    particleAlphas[i] = Math.random() * 0.8 + 0.2
}

const particlesGeometry = new THREE.BufferGeometry()
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
particlesGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1))
particlesGeometry.setAttribute('alpha', new THREE.BufferAttribute(particleAlphas, 1))

const particlesMaterial = new THREE.PointsMaterial({
    color: parameters.materialColor,
    size: parameters.particleSizes,
    sizeAttenuation: true,
    transparent: true,
    opacity: parameters.particleOpacity
})

const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)

/**
 * Lights
 */
const directionalLight = new THREE.DirectionalLight('#ffffff', parameters.lightIntensity)
directionalLight.position.set(1, 1, 0)
scene.add(directionalLight)

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Cursor
 */
const cursor = { x: 0, y: 0 }
window.addEventListener('mousemove', (event) => {
    cursor.x = event.clientX / sizes.width - 0.5
    cursor.y = -(event.clientY / sizes.height - 0.5)
})

/**
 * Scroll
 */
let scrollY = window.scrollY
let currentSection = 0
window.addEventListener('scroll', () => {
    scrollY = window.scrollY
    const newSection = Math.round(scrollY / sizes.height)
    if (newSection != currentSection) {
        currentSection = newSection
        gsap.to(sectionMeshes[currentSection].rotation, {
            duration: 1.5,
            ease: 'power2.inOut',
            x: '+=6',
            y: '+=3',
            z: '+=1.5'
        })
    }
})

/**
 * Camera & Group
 */
const cameraGroup = new THREE.Group()
scene.add(cameraGroup)
const camera = new THREE.PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 6
cameraGroup.add(camera)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true })
renderer.setClearAlpha(0)
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Clock
 */
const clock = new THREE.Clock()
let previousTime = 0

/**
 * Animate
 */
const tick = () => {
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - previousTime
    previousTime = elapsedTime

    // Animate material color dynamically
    material.color.r = (Math.sin(elapsedTime * 0.5) + 1) / 2
    material.color.g = (Math.sin(elapsedTime * 0.7 + 1) + 1) / 2
    material.color.b = (Math.sin(elapsedTime * 0.9 + 2) + 1) / 2
    particlesMaterial.color.copy(material.color)

    // Permanent rotation of objects
    for (const mesh of sectionMeshes) {
        mesh.rotation.x += deltaTime * parameters.rotationSpeedX
        mesh.rotation.y += deltaTime * parameters.rotationSpeedY
    }

    // Animate camera scroll
    camera.position.y = -scrollY / sizes.height * objectsDistance

    // Parallax with easing
    const parallaxX = cursor.x * 0.5
    const parallaxY = cursor.y * 0.5
    cameraGroup.position.x += (parallaxX - cameraGroup.position.x) * 5 * deltaTime
    cameraGroup.position.y += (parallaxY - cameraGroup.position.y) * 5 * deltaTime

    // Animate particles subtly
    for (let i = 0; i < particlesCount; i++) {
        particlesGeometry.attributes.position.array[i * 3 + 1] += Math.sin(elapsedTime + i) * 0.0005
    }
    particlesGeometry.attributes.position.needsUpdate = true

    // Render
    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}

tick()

/**
 * HTML Text Animation
 */
const sections = document.querySelectorAll('.section')
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY
    sections.forEach((section, index) => {
        const sectionTop = index * sizes.height
        const sectionBottom = sectionTop + sizes.height

        if (scrollY >= sectionTop && scrollY < sectionBottom) {
            gsap.to(section, { opacity: 1, y: 0, duration: 1, ease: "power2.out" })
        } else {
            gsap.to(section, { opacity: 0, y: 50, duration: 1, ease: "power2.out" })
        }
    })
})

/**
 * GUI Controls
 */
gui.addColor(parameters, 'materialColor').onChange(() => {
    material.color.set(parameters.materialColor)
    particlesMaterial.color.set(parameters.materialColor)
})
gui.add(parameters, 'rotationSpeedX', 0, 1, 0.01)
gui.add(parameters, 'rotationSpeedY', 0, 1, 0.01)
gui.add(parameters, 'lightIntensity', 0, 5, 0.1).onChange(() => {
    directionalLight.intensity = parameters.lightIntensity
})
gui.add(parameters, 'particleSizes', 0.01, 0.1, 0.01).onChange(() => {
    particlesMaterial.size = parameters.particleSizes
})
gui.add(parameters, 'particleOpacity', 0, 1, 0.01).onChange(() => {
    particlesMaterial.opacity = parameters.particleOpacity
})
