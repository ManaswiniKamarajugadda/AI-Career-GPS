import React, { useEffect, useRef } from 'react'

export default function ParticleBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrameId
    
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const handleResize = () => {
      if (!canvas) return
      width = (canvas.width = window.innerWidth)
      height = (canvas.height = window.innerHeight)
    }

    window.addEventListener('resize', handleResize)

    // Configuration for floating ambient orbs (vibrant but theme-adaptive)
    const orbs = [
      {
        x: width * 0.25,
        y: height * 0.25,
        vx: 0.15,
        vy: 0.1,
        radius: Math.min(width, height) * 0.45,
        color: '59, 130, 246', // Blue (#3B82F6)
        opacity: 0.12
      },
      {
        x: width * 0.75,
        y: height * 0.35,
        vx: -0.1,
        vy: 0.15,
        radius: Math.min(width, height) * 0.5,
        color: '139, 92, 246', // Violet (#8B5CF6)
        opacity: 0.10
      },
      {
        x: width * 0.5,
        y: height * 0.75,
        vx: 0.12,
        vy: -0.12,
        radius: Math.min(width, height) * 0.48,
        color: '6, 182, 212', // Cyan (#06B6D4)
        opacity: 0.09
      },
      {
        x: width * 0.3,
        y: height * 0.65,
        vx: -0.08,
        vy: 0.08,
        radius: Math.min(width, height) * 0.35,
        color: '244, 63, 94', // Rose Accent
        opacity: 0.06
      }
    ]

    const draw = () => {
      // Clear canvas transparently so the CSS transitioned body background shows through
      ctx.clearRect(0, 0, width, height)
      
      const isDark = document.documentElement.classList.contains('dark')

      // Draw each soft blending orb
      orbs.forEach((orb) => {
        orb.x += orb.vx
        orb.y += orb.vy

        // Keep orbs bouncing gently off a loose bounding margin
        const margin = orb.radius * 0.5
        if (orb.x < -margin || orb.x > width + margin) orb.vx *= -1
        if (orb.y < -margin || orb.y > height + margin) orb.vy *= -1

        // Create beautiful radial gradient for glassmorphism
        const gradient = ctx.createRadialGradient(
          orb.x, orb.y, 0,
          orb.x, orb.y, orb.radius
        )
        
        // Scale down orb intensity slightly in light mode for soft premium contrast
        const currentOpacity = isDark ? orb.opacity : orb.opacity * 0.45
        gradient.addColorStop(0, `rgba(${orb.color}, ${currentOpacity})`)
        gradient.addColorStop(1, `rgba(${orb.color}, 0)`)

        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2)
        ctx.fill()
      })

      // Add a subtle grid/dot noise pattern (light dots in dark mode, dark dots in light mode)
      const dotSpacing = 40
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(15, 23, 42, 0.025)'
      for (let x = 0; x < width; x += dotSpacing) {
        for (let y = 0; y < height; y += dotSpacing) {
          ctx.fillRect(x, y, 1, 1)
        }
      }

      animationFrameId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
    />
  )
}
