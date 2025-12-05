import { Canvas, Image } from "skia-canvas";
import * as fs from "fs";

type Face = "front" | "back" | "left" | "right" | "top" | "bottom";

interface SkinPart {
  name: string;
  faces: Record<Face, Image>;
}

export class MinecraftSkin {
  private skin: Image;

  constructor(path: string) {
    this.skin = new Image();
    this.skin.src = fs.readFileSync(path);
  }

  private extractRegion(x: number, y: number, w: number, h: number): Image {
    const canvas = new Canvas(w, h);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(this.skin, x, y, w, h, 0, 0, w, h);
    const img = new Image();
    img.src = canvas.toBuffer("png");
    return img;
  }

  /** 头部六个面 */
  public parseHead(): SkinPart {
    return {
      name: "head",
      faces: {
        front: this.extractRegion(8, 8, 8, 8),
        back: this.extractRegion(24, 8, 8, 8),
        left: this.extractRegion(16, 8, 8, 8),
        right: this.extractRegion(0, 8, 8, 8),
        top: this.extractRegion(8, 0, 8, 8),
        bottom: this.extractRegion(16, 0, 8, 8),
      },
    };
  }

  /** 身体六个面 */
  public parseBody(): SkinPart {
    return {
      name: "body",
      faces: {
        front: this.extractRegion(20, 20, 8, 12),
        back: this.extractRegion(32, 20, 8, 12),
        left: this.extractRegion(28, 20, 4, 12),
        right: this.extractRegion(16, 20, 4, 12),
        top: this.extractRegion(20, 16, 8, 4),
        bottom: this.extractRegion(28, 16, 8, 4),
      },
    };
  }

  /** 左臂六个面 */
  public parseLeftArm(isSlim: boolean): SkinPart {
    const armWidth = isSlim ? 3 : 4;
    return {
      name: "leftArm",
      faces: {
        front: this.extractRegion(36, 52, armWidth, 12),
        back: this.extractRegion(44, 52, armWidth, 12),
        left: this.extractRegion(40, 52, armWidth, 12),
        right: this.extractRegion(32, 52, armWidth, 12),
        top: this.extractRegion(36, 48, armWidth, 4),
        bottom: this.extractRegion(40, 48, armWidth, 4),
      },
    };
  }

  /** 右臂六个面 */
  public parseRightArm(isSlim: boolean): SkinPart {
    const armWidth = isSlim ? 3 : 4;
    return {
      name: "rightArm",
      faces: {
        front: this.extractRegion(44, 20, armWidth, 12),
        back: this.extractRegion(52, 20, armWidth, 12),
        left: this.extractRegion(48, 20, armWidth, 12),
        right: this.extractRegion(40, 20, armWidth, 12),
        top: this.extractRegion(44, 16, armWidth, 4),
        bottom: this.extractRegion(48, 16, armWidth, 4),
      },
    };
  }

  /** 左腿六个面 */
  public parseLeftLeg(): SkinPart {
    return {
      name: "leftLeg",
      faces: {
        front: this.extractRegion(20, 52, 4, 12),
        back: this.extractRegion(28, 52, 4, 12),
        left: this.extractRegion(24, 52, 4, 12),
        right: this.extractRegion(16, 52, 4, 12),
        top: this.extractRegion(20, 48, 4, 4),
        bottom: this.extractRegion(24, 48, 4, 4),
      },
    };
  }

  /** 右腿六个面 */
  public parseRightLeg(): SkinPart {
    return {
      name: "rightLeg",
      faces: {
        front: this.extractRegion(4, 20, 4, 12),
        back: this.extractRegion(12, 20, 4, 12),
        left: this.extractRegion(8, 20, 4, 12),
        right: this.extractRegion(0, 20, 4, 12),
        top: this.extractRegion(4, 16, 4, 4),
        bottom: this.extractRegion(8, 16, 4, 4),
      },
    };
  }

  /** 判断是否是纤细模型 (Alex) */
  public isSlimModel(): boolean {
    // 检查右臂区域宽度是否为 3 像素
    const canvas = new Canvas(64, 64);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(this.skin, 0, 0);
    const imgData = ctx.getImageData(44, 20, 4, 12); // 右臂区域
    return imgData.width === 3; // 如果宽度是 3 → Slim
  }
}
