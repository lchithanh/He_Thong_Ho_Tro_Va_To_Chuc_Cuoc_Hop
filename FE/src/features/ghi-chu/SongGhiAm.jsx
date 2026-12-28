import { useEffect, useRef, useState } from 'react'

export default function SongGhiAm({ stream, tamDung }) {
  const canvas = useRef(null)
  const tichLuy = useRef(0)
  const [giay, setGiay] = useState(0)
  useEffect(() => {
    if (tamDung) return
    const start = performance.now()
    const timer = setInterval(
      () => setGiay(Math.floor((tichLuy.current + performance.now() - start) / 1000)),
      250,
    )
    return () => {
      clearInterval(timer)
      tichLuy.current += performance.now() - start
    }
  }, [tamDung])
  useEffect(() => {
    if (
      !stream ||
      tamDung ||
      !window.AudioContext ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    let ctx, frame
    const stop = () => {
      cancelAnimationFrame(frame)
      ctx?.close().catch(() => {})
    }
    try {
      ctx = new AudioContext()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 512
      ctx.createMediaStreamSource(stream).connect(analyser)
      const data = new Uint8Array(analyser.fftSize)
      const pen = canvas.current.getContext('2d')
      const draw = () => {
        analyser.getByteTimeDomainData(data)
        pen.clearRect(0, 0, 512, 64)
        pen.strokeStyle = '#0d9488'
        pen.lineWidth = 2
        pen.beginPath()
        for (let i = 0; i < data.length; i++) pen.lineTo(i, 32 + (data[i] - 128) * 0.65)
        pen.stroke()
        frame = requestAnimationFrame(draw)
      }
      draw()
    } catch {
      stop()
      return
    }
    return stop
  }, [stream, tamDung])
  return (
    <div className="flex w-full items-center gap-3 rounded-md bg-teal-50 px-2 text-teal-900">
      <canvas
        ref={canvas}
        width={512}
        height={64}
        className="h-10 min-w-0 flex-1 motion-reduce:hidden"
        aria-hidden="true"
      />
      <span className="py-1 text-xs font-semibold tabular-nums">
        {String(Math.floor(giay / 60)).padStart(2, '0')}:{String(giay % 60).padStart(2, '0')}
      </span>
    </div>
  )
}
