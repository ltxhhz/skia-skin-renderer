import { writeFileSync } from 'fs'
import { SkinViewer } from 'skinview3d'
import { Image } from 'skia-canvas'
import { Vector3 } from 'three-skia'

const skin = new Image()
skin.onload = () => {
  console.log('skin loaded')
  const skinViewer = new SkinViewer({
    width: 300,
    height: 300,
    skin,
    fov: 65
  })
  skinViewer.camera.position.set(20, 22, 20)

  skinViewer.camera.lookAt(new Vector3(0, 0, 0))
  skinViewer.draw()
  skinViewer.canvas.png.then(buf => {
    writeFileSync('skin-viewer-output.png', buf)
    console.log('渲染完成，已保存为 skin-viewer-output.png')
  })
}
skin.src = 'E:\\Games\\skin\\steve.png'
