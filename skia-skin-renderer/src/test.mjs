import { writeFileSync } from 'fs'
import { Canvas } from 'skia-canvas'
import * as THREE from 'three-skia'
import { CanvasRenderer, Scene, PerspectiveCamera, BoxGeometry, Mesh, MeshBasicMaterial } from 'three-skia'
import { initCanvasRenderer } from './CanvasRenderer.mjs'

const objThree = {}
const TH = new Proxy(THREE, {
  get: (t, p) => objThree[p] || t[p],
  set: (t, p, v) => objThree[p] = v
})
// initProjector(TH)
const canvas = new Canvas(800, 600)
// 用 CanvasRenderer 渲染
const renderer = new TH.CanvasRenderer({ canvas })

// 创建场景和相机
const scene = new Scene()
const camera = new PerspectiveCamera(75, 800 / 600, 0.1, 1000)
camera.position.z = 5
// 添加一个立方体
const geometry = new BoxGeometry()
const material = new MeshBasicMaterial({ color: 0x00ff00 })
const cube = new Mesh(geometry, material)
scene.add(cube)

// 渲染一帧
cube.rotation.x = 0.5
cube.rotation.y = 0.8
renderer.setClearColor(0xffffff, 0)
renderer.setSize(800, 600, false)
renderer.render(scene, camera)

// 导出 PNG
canvas.png.then(buf => {
  writeFileSync('output.png', buf)
  console.log('渲染完成，已保存为 output.png')
})
