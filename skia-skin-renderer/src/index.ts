import { Canvas, Image } from 'skia-canvas'
import fs from 'fs'

// 读取皮肤 PNG
const skin = new Image()
skin.src = fs.readFileSync('E:\\Games\\skin\\steve-holding-slime-22985047.png')

const magnification = 5

// 创建画布
const canvas = new Canvas(256 * magnification, 256 * magnification)
const ctx = canvas.getContext('2d')

// 定义立方体顶点 (简化版)
const cube = [
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 } // 前面
  // ... 其他面
]

// 投影函数
function project(v: any, d = 3) {
  return {
    x: (v.x / (v.z + d)) * 100 + 128,
    y: (v.y / (v.z + d)) * 100 + 128
  }
}
ctx.scale(magnification, magnification)
ctx.imageSmoothingEnabled = false
// 示例：绘制前面贴图
const p = cube.map(v => project(v))
ctx.drawImage(skin, 8, 8, 8, 8, p[0].x, p[0].y, 64, 64) // 前面区域
ctx.scale(-magnification, -magnification)
// 输出 PNG
canvas.toBuffer('png').then(buffer => {
  fs.writeFileSync('head.png', buffer)
})
