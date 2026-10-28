'use client'

import { useCallback, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { Button } from '@enplan/ui'

type Props = {
  file: File
  aspect: number
  shape?: 'rect' | 'round'
  outputSize: number
  // PNG is lossless — worth it for logos (flat colors, text) where JPEG
  // compression artifacts are visible; photos stay JPEG for file size.
  format?: 'image/jpeg' | 'image/png'
  onCancel: () => void
  onConfirm: (blob: Blob) => void
}

function createImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.addEventListener('load', () => resolve(img))
    img.addEventListener('error', reject)
    img.src = src
  })
}

async function getCroppedImageBlob(
  imageSrc: string,
  cropPixels: Area,
  outputSize: number,
  format: 'image/jpeg' | 'image/png',
): Promise<Blob> {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  canvas.width = outputSize
  canvas.height = Math.round(outputSize * (cropPixels.height / cropPixels.width))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not supported')
  ctx.drawImage(
    image,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))),
      format,
      format === 'image/jpeg' ? 0.9 : undefined,
    )
  })
}

export function ImageCropperModal({
  file,
  aspect,
  shape = 'rect',
  outputSize,
  format = 'image/jpeg',
  onCancel,
  onConfirm,
}: Props) {
  const [imageSrc] = useState(() => URL.createObjectURL(file))
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [saving, setSaving] = useState(false)

  const onCropComplete = useCallback((_croppedArea: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels)
  }, [])

  function handleCancel() {
    URL.revokeObjectURL(imageSrc)
    onCancel()
  }

  async function handleConfirm() {
    if (!croppedAreaPixels) return
    setSaving(true)
    try {
      const blob = await getCroppedImageBlob(imageSrc, croppedAreaPixels, outputSize, format)
      onConfirm(blob)
    } finally {
      URL.revokeObjectURL(imageSrc)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-carbon">
      <div className="relative flex-1">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={aspect}
          cropShape={shape}
          showGrid={shape === 'rect'}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
        />
      </div>
      <div className="flex flex-col gap-4 bg-white p-5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-carbon/50">Zoom</span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="flex-1 accent-lima"
          />
        </div>
        <div className="flex gap-3">
          <Button type="button" variant="outline" fullWidth onClick={handleCancel} disabled={saving}>
            Cancelar
          </Button>
          <Button type="button" fullWidth onClick={handleConfirm} loading={saving}>
            Listo
          </Button>
        </div>
      </div>
    </div>
  )
}
