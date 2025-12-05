import { Image } from 'skia-canvas'

export type RemoteImage =
  | string
  | {
      src: string
    }

export async function loadImage(source: RemoteImage): Promise<Image> {
  const image = new Image()
  return new Promise((resolve, reject) => {
    image.onload = () => resolve(image)
    image.onerror = reject
    if (typeof source === 'string') {
      image.src = source
    } else {
      image.src = source.src
    }
  })
}
