import { useEffect, useRef, useState, useCallback } from 'react'

const WS_URL = 'ws://localhost:3001'

/**
 * WebSocket hook for real-time notifications
 * Auto-reconnects on disconnect with exponential backoff
 */
export function useWebSocket(user) {
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)
  const [notifications, setNotifications] = useState([])
  const [connected, setConnected] = useState(false)
  const retryCount = useRef(0)

  const connect = useCallback(() => {
    if (!user) return

    try {
      const ws = new WebSocket(WS_URL)
      wsRef.current = ws

      ws.onopen = () => {
        setConnected(true)
        retryCount.current = 0
        // Authenticate
        ws.send(JSON.stringify({ type: 'auth', user }))
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          if (msg.type === 'notification') {
            setNotifications(prev => [msg.data, ...prev].slice(0, 50))
            // Play notification sound
            playNotifSound()
          }
        } catch (e) {}
      }

      ws.onclose = () => {
        setConnected(false)
        // Reconnect with exponential backoff
        const delay = Math.min(1000 * Math.pow(2, retryCount.current), 30000)
        retryCount.current++
        reconnectTimer.current = setTimeout(connect, delay)
      }

      ws.onerror = () => {
        ws.close()
      }
    } catch (e) {
      // Retry
      const delay = Math.min(1000 * Math.pow(2, retryCount.current), 30000)
      retryCount.current++
      reconnectTimer.current = setTimeout(connect, delay)
    }
  }, [user])

  useEffect(() => {
    connect()
    return () => {
      if (wsRef.current) wsRef.current.close()
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
    }
  }, [connect])

  const clearNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  return { notifications, connected, clearNotifications }
}

/** Play a subtle notification sound */
function playNotifSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.1)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.3)
  } catch (e) {}
}
