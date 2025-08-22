import React, { useEffect, useRef, useState, useMemo } from 'react'
import { NeonPeriodicScene } from './three/scene'
import { ELEMENTS } from './data/elements'
import { SERIES_COLORS } from './three/colors'

const SERIES = [
  "alkali metal",
  "alkaline earth metal",
  "transition metal",
  "post-transition metal",
  "metalloid",
  "nonmetal",
  "halogen",
  "noble gas",
  "lanthanide",
  "actinide"
]

export default function App(){
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [picked, setPicked] = useState(null)
  const [query, setQuery] = useState('')

  useEffect(()=>{
    const s = new NeonPeriodicScene(canvasRef.current, (el)=>{
      setPicked(el)
    })
    sceneRef.current = s
    return ()=>{ /* no dispose necessary for vite dev */ }
  }, [])

  const filtered = useMemo(()=>{
    const q = query.trim().toLowerCase()
    if(!q) return ELEMENTS
    return ELEMENTS.filter(e =>
      e.symbol.toLowerCase().includes(q) ||
      e.name.toLowerCase().includes(q) ||
      String(e.Z) === q
    )
  }, [query])

  return (
    <div className="app">
      <div className="hud">
        <strong>Neon 3D Periodic Table</strong>
        <span className="small">Click an element tile to dive in</span>
        <div className="legend">
          {SERIES.map(s => (
            <div key={s}><span className="dot" style={{color: SERIES_COLORS[s]}}></span>{s}</div>
          ))}
        </div>
      </div>
      <div className="controlbar">
        <input
          className="search"
          placeholder="Search (symbol, name, Z)"
          value={query}
          onChange={e=>setQuery(e.target.value)}
          title="Type a symbol like 'Fe', a name like 'iron', or atomic number like '26'"
        />
        {picked && (
          <button className="button" onClick={()=>{ setPicked(null); sceneRef.current?.backToIdle() }}>Back</button>
        )}
        <a className="button" href="https://threejs.org/" target="_blank" rel="noreferrer">three.js</a>
        <a className="button" href="https://greensock.com/gsap/" target="_blank" rel="noreferrer">GSAP</a>
      </div>

      <div className={"dim" + (picked ? " active" : "")}></div>
      <div className="grid-overlay"></div>

      <div className="canvas-wrap">
        <canvas ref={canvasRef}></canvas>
      </div>

      {picked && (
        <div className="details">
          <div className="panel">
            <div className="elem-header">
              <div className="elem-symbol">{picked.symbol}</div>
              <div className="elem-name">{picked.name}</div>
            </div>
            <div className="kv">
              <div><b>Atomic #</b><br/><span>{picked.Z}</span></div>
              <div><b>Series</b><br/><span>{picked.series}</span></div>
              <div><b>Category Color</b><br/><span style={{color: SERIES_COLORS[picked.series]}}>{SERIES_COLORS[picked.series]}</span></div>
              <div><b>Notes</b><br/><span>Click "Back" to return</span></div>
            </div>
            <p className="small" style={{marginTop: 10, opacity: .8}}>
              Tip: You can extend the dataset (<code>src/data/elements.js</code>) to add electron configs, states, melting/boiling points, etc.
              The UI will render any extra fields you include.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
