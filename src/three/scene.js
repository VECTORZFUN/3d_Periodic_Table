import * as THREE from 'three'
import { UnrealBloomPass } from 'three-stdlib'
import { EffectComposer } from 'three-stdlib'
import { RenderPass } from 'three-stdlib'
import gsap from 'gsap'
import { SERIES_COLORS } from './colors'
import { ELEMENTS } from '../data/elements'

export class NeonPeriodicScene{
  constructor(canvas, onPick){
    this.canvas = canvas
    this.onPick = onPick
    this.width = canvas.clientWidth
    this.height = canvas.clientHeight
    this.clock = new THREE.Clock()

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x03060f)

    this.camera = new THREE.PerspectiveCamera(55, this.width/this.height, 0.1, 2000)
    this.camera.position.set(0, 14, 48)

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setSize(this.width, this.height)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    // postprocessing for a soft bloom neon vibe
    const renderPass = new RenderPass(this.scene, this.camera)
    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(renderPass)
    const bloom = new UnrealBloomPass(new THREE.Vector2(this.width, this.height), 0.65, 0.8, 0.1)
    this.composer.addPass(bloom)

    this.controls = { idle: true, target: new THREE.Vector3() }
    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2()

    this._setupLights()
    this._setupBackgroundCube()
    this._setupGrid()

    window.addEventListener('resize', () => this._onResize())
    canvas.addEventListener('pointermove', (e) => this._onMove(e))
    canvas.addEventListener('click', (e) => this._onClick(e))

    this._loop()
  }

  _setupLights(){
    this.scene.add(new THREE.AmbientLight(0x66aaff, .35))
    const dir1 = new THREE.DirectionalLight(0x66ccff, .8)
    dir1.position.set(20,30,10)
    this.scene.add(dir1)
    const dir2 = new THREE.DirectionalLight(0xff66cc, .5)
    dir2.position.set(-20,-10,30)
    this.scene.add(dir2)
  }

  _setupBackgroundCube(){
    const size = 60
    const geo = new THREE.BoxGeometry(size, size, size)
    const mat = new THREE.MeshBasicMaterial({
      color: 0x0b1430,
      wireframe: true,
      transparent: true,
      opacity: 0.16
    })
    this.bgCube = new THREE.Mesh(geo, mat)
    this.scene.add(this.bgCube)
  }

  _setupGrid(){
    this.group = new THREE.Group()
    this.scene.add(this.group)

    // arrange 118 elements as a 2D grid (18 columns x 7 rows approx), then give depth parallax
    const cols = 18
    const tileW = 2.2
    const tileH = 2.8
    const gap = 0.35
    const startX = -((cols-1)*(tileW+gap))/2
    const startY = 10

    const depthBands = { // little z-offset by series for sci-fi layered feel
      "alkali metal": -2.4, "alkaline earth metal": -2.0, "transition metal": -1.2,
      "post-transition metal": -0.8, "metalloid": -0.4, "nonmetal": 0.0,
      "halogen": 0.6, "noble gas": 1.2, "lanthanide": -1.8, "actinide": -1.8, "unknown": 0
    }

    this.tiles = []
    ELEMENTS.forEach((el, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = startX + col*(tileW+gap)
      const y = startY - row*(tileH+gap)
      const z = depthBands[el.series] ?? 0

      const geo = new THREE.BoxGeometry(tileW, tileH, 0.28)
      const color = new THREE.Color(SERIES_COLORS[el.series] || SERIES_COLORS["unknown"])
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x0a0f1f),
        emissive: color,
        emissiveIntensity: 0.65,
        metalness: 0.5,
        roughness: 0.35
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(x, y, z)
      mesh.userData = { el }
      this.group.add(mesh)
      this.tiles.push(mesh)

      // add symbol text via canvas texture plane
      const label = this._makeLabel(el.symbol, color)
      label.position.set(x, y+0.15, z+0.2)
      this.scene.add(label)

      const small = this._makeSmallLabel(String(el.Z), color)
      small.position.set(x - tileW*0.42, y + tileH*0.42, z+0.2)
      this.scene.add(small)
    })

    // subtle idle motion
    gsap.to(this.group.rotation, { y: "+=0.4", duration: 18, ease: "none", repeat: -1 })
  }

  _makeLabel(text, color){
    const canvas = document.createElement('canvas')
    const size = 256; canvas.width=size; canvas.height=size
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0,0,size,size)
    ctx.fillStyle = "rgba(0,0,0,0)"
    ctx.fillRect(0,0,size,size)
    ctx.font = "bold 140px Consolas, monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = color.getStyle()
    ctx.shadowColor = color.getStyle()
    ctx.shadowBlur = 24
    ctx.fillText(text, size/2, size/2+10)
    const tex = new THREE.CanvasTexture(canvas)
    tex.minFilter = THREE.LinearFilter
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true })
    const sprite = new THREE.Sprite(mat)
    sprite.scale.set(1.5, 1.5, 1)
    return sprite
  }

  _makeSmallLabel(text, color){
    const canvas = document.createElement('canvas')
    const size = 128; canvas.width=size; canvas.height=size
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0,0,size,size)
    ctx.font = "bold 60px Consolas, monospace"
    ctx.textAlign = "left"
    ctx.textBaseline = "top"
    ctx.fillStyle = color.getStyle()
    ctx.shadowColor = color.getStyle()
    ctx.shadowBlur = 18
    ctx.fillText(text, 8, 8)
    const tex = new THREE.CanvasTexture(canvas)
    tex.minFilter = THREE.LinearFilter
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true })
    const sprite = new THREE.Sprite(mat)
    sprite.scale.set(0.9, 0.9, 1)
    return sprite
  }

  _onResize(){
    this.width = this.canvas.clientWidth
    this.height = this.canvas.clientHeight
    this.camera.aspect = this.width/this.height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(this.width, this.height)
    this.composer.setSize(this.width, this.height)
  }

  _onMove(e){
    const rect = this.canvas.getBoundingClientRect()
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    this.pointer.y = - ((e.clientY - rect.top) / rect.height) * 2 + 1
  }

  _onClick(e){
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const intersects = this.raycaster.intersectObjects(this.tiles, false)
    if(intersects.length){
      const mesh = intersects[0].object
      const { el } = mesh.userData
      this.focusTile(mesh, el)
    }
  }

  focusTile(mesh, el){
    const target = mesh.position.clone()
    // camera animation
    const camTo = target.clone().add(new THREE.Vector3(0, 0, 8))
    gsap.to(this.camera.position, { x: camTo.x, y: camTo.y, z: camTo.z, duration: 0.85, ease: 'power3.inOut' })
    gsap.to(this.controls.target, { x: target.x, y: target.y, z: target.z, duration: 0.85, ease: 'power3.inOut' })
    gsap.to(this.bgCube.rotation, { x: `+=${Math.random()*1+0.6}`, y: `+=${Math.random()*1+0.6}`, duration: 1.2, ease: 'expo.out' })
    this.onPick?.(el, true)
  }

  backToIdle(){
    gsap.to(this.camera.position, { x: 0, y: 14, z: 48, duration: 0.9, ease: 'power3.inOut' })
    gsap.to(this.controls.target, { x: 0, y: 0, z: 0, duration: 0.9, ease: 'power3.inOut' })
  }

  _loop(){
    requestAnimationFrame(()=>this._loop())
    const t = this.clock.getElapsedTime()
    this.bgCube.rotation.y += 0.0008
    this.bgCube.rotation.x = Math.sin(t*0.12)*0.08
    this.camera.lookAt(this.controls.target)
    this.composer.render()
  }
}
