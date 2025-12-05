import { Scene, PerspectiveCamera, BoxGeometry, Mesh, MeshBasicMaterial } from 'three-skia/old'
// 假设你有旧版 ES5 类的实现，命名为 OldPerspectiveCamera, OldObject3D
import { PerspectiveCamera as NewPerspectiveCamera  } from 'three-skia'
function testCameraMatrices() {
  const scene = new Scene();

  // 旧版相机
  const oldCamera = new PerspectiveCamera(75, 800/600, 0.1, 1000);
  oldCamera.position.z = 5;
  oldCamera.updateMatrixWorld();
  console.log("旧版 matrixWorldInverse:", oldCamera.matrixWorldInverse.elements);

  // 新版相机 (ES6 改写)
  const newCamera = new NewPerspectiveCamera(75, 800/600, 0.1, 1000);
  newCamera.position.z = 5;
  newCamera.updateMatrixWorld();
  console.log("新版 matrixWorldInverse:", newCamera.matrixWorldInverse.elements);

  // 添加一个立方体测试
  const cube = new Mesh(new BoxGeometry(), new MeshBasicMaterial({ color: 0x00ff00 }));
  scene.add(cube);
  cube.rotation.x = 0.5;
  cube.rotation.y = 0.8;
  cube.updateMatrixWorld();

  console.log("立方体 matrixWorld:", cube.matrixWorld.elements);
}

testCameraMatrices();
