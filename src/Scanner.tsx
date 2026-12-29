import { useEffect, useRef, useState } from 'react'
import '@tensorflow/tfjs'
import * as coco from '@tensorflow-models/coco-ssd'
import { items } from './data'

export default function Scanner({ onPick }: { onPick: (name: string) => void }) {
  const video = useRef<HTMLVideoElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const [on, setOn] = useState(false)
  const [status, setStatus] = useState('Camera is off.')
  const [found, setFound] = useState<coco.DetectedObject[]>([])

  useEffect(() => {
    if (!on) return
    let live = true, timer = 0, stream: MediaStream | undefined
    ;(async () => {
      try {
        setStatus('Allow camera access…')
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        if (!live) return stream.getTracks().forEach(t => t.stop())
        const v = video.current!
        v.srcObject = stream; await v.play()
        setStatus('Loading AI model…')
        const model = await coco.load()
        if (!live) return
        setStatus('Scanning. Hold an object in view.')
        const loop = async () => {
          const results = (await model.detect(v)).filter(d => d.class !== 'person')
          if (!live) return
          const c = canvas.current!, g = c.getContext('2d')!
          c.width = v.videoWidth; c.height = v.videoHeight
          g.strokeStyle = g.fillStyle = '#10b981'; g.lineWidth = 3; g.font = '18px sans-serif'
          for (const d of results) {
            const [x, y, w, h] = d.bbox
            g.strokeRect(x, y, w, h)
            g.fillText(`${d.class} ${Math.round(d.score * 100)}%`, x, Math.max(y - 6, 18))
          }
          setFound(results)
          timer = window.setTimeout(loop, 500)
        }
        loop()
      } catch (e) {
        setStatus(`Could not start: ${(e as Error).message}. Check camera permission and internet, or choose manually.`)
      }
    })()
    return () => {
      live = false; clearTimeout(timer); stream?.getTracks().forEach(t => t.stop())
      canvas.current?.getContext('2d')?.clearRect(0, 0, 9999, 9999); setFound([]); setStatus('Camera is off.')
    }
  }, [on])

  return (
    <div className="card space-y-3">
      <div className="relative bg-zinc-900 rounded-lg overflow-hidden min-h-48">
        <video ref={video} muted playsInline className={`w-full ${on ? '' : 'invisible'}`} />
        <canvas ref={canvas} className="absolute inset-0 w-full h-full" />
      </div>
      <p role="status">{status}</p>
      <button className="btn" onClick={() => setOn(!on)}>{on ? 'Stop camera' : 'Start camera'}</button>
      {found.map((d, n) => {
        const matches = items.filter(i => i.coco === d.class)
        return (
          <div key={n} className="border-t pt-2">
            <b>{d.class}</b>, {Math.round(d.score * 100)}% confidence
            {d.score < 0.65 && <span className="text-amber-700"> (uncertain, please check)</span>}
            <div className="flex flex-wrap gap-2 mt-1">
              {matches.map(m => <button key={m.name} className="btn text-sm" onClick={() => onPick(m.name)}>Use: {m.name}</button>)}
              {!matches.length && <span>Not supported yet. Choose manually.</span>}
            </div>
          </div>)
      })}
      <label className="block">Manual selection{' '}
        <select value="" onChange={e => onPick(e.target.value)}>
          <option value="" disabled>Choose an object</option>
          {items.map(i => <option key={i.name}>{i.name}</option>)}
        </select>
      </label>
    </div>
  )
}
