import Koa from 'koa'
import Router from '@koa/router'
import serve from 'koa-static'
import { writeFileSync, readFileSync, existsSync } from 'fs'
import { SkinViewer } from 'skinview3d'
import { Image } from 'skia-canvas'
import { Vector3 } from 'three-skia'

const app = new Koa()
const router = new Router()

// 提供静态文件服务（包括前端页面）
app.use(serve('./public'))

// API路由：根据参数渲染皮肤
router.get('/render', async ctx => {
  try {
    // 获取查询参数
    const { skinPath, width = 300, height = 300, cameraX = 20, cameraY = 2, cameraZ = 20, fov = 50, zoom = 0.9 } = ctx.query

    // 检查皮肤文件是否存在
    if (!skinPath || !existsSync(skinPath)) {
      ctx.status = 400
      ctx.body = { error: 'Invalid skin path' }
      return
    }

    // 加载皮肤图像
    const skin = new Image()
    skin.src = readFileSync(skinPath)

    // 创建 SkinViewer 实例
    const skinViewer = new SkinViewer({
      width: parseInt(width),
      height: parseInt(height),
      skin,
      fov: parseFloat(fov),
      zoom: parseFloat(zoom)
    })

    // 设置相机位置
    skinViewer.camera.position.set(parseFloat(cameraX), parseFloat(cameraY), parseFloat(cameraZ))

    // 相机看向原点
    skinViewer.camera.lookAt(new Vector3(0, 0, 0))

    // 绘制场景
    skinViewer.draw()

    // 获取PNG数据
    const buffer = await skinViewer.canvas.png

    // 返回图片
    ctx.type = 'image/png'
    ctx.body = buffer
  } catch (error) {
    ctx.status = 500
    ctx.body = { error: error.message }
  }
})

// API路由：获取默认皮肤路径渲染
router.get('/render-default', async ctx => {
  try {
    const skinPath = 'E:\\Games\\skin\\steve.png' // 默认皮肤路径

    // 检查皮肤文件是否存在
    if (!existsSync(skinPath)) {
      ctx.status = 400
      ctx.body = { error: 'Default skin not found' }
      return
    }

    // 获取查询参数
    const { width = 300, height = 300, cameraX = 20, cameraY = 2, cameraZ = 20, fov = 50, zoom = 0.9 } = ctx.query

    // 加载皮肤图像
    const skin = new Image()
    skin.src = readFileSync(skinPath)

    // 创建 SkinViewer 实例
    const skinViewer = new SkinViewer({
      width: parseInt(width),
      height: parseInt(height),
      skin,
      fov: parseFloat(fov),
      zoom: parseFloat(zoom)
    })

    // 设置相机位置
    skinViewer.camera.position.set(parseFloat(cameraX), parseFloat(cameraY), parseFloat(cameraZ))

    // 相机看向原点
    skinViewer.camera.lookAt(new Vector3(0, 0, 0))

    // 绘制场景
    skinViewer.draw()

    // 获取PNG数据
    const buffer = await skinViewer.canvas.png

    // 返回图片
    ctx.type = 'image/png'
    ctx.body = buffer
  } catch (error) {
    ctx.status = 500
    ctx.body = { error: error.message }
  }
})

app.use(router.routes())
app.use(router.allowedMethods())

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Skin renderer server running on http://localhost:${PORT}`)
})
