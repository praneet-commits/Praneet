import { useState } from 'react'
import photo from '../assets/hero-garage.webp'

const HOUSE = 'M30 246 L320 40 L610 246 V600 H30 Z'

/** The logo mark at full size. The door carries the logo's lines and lights, then rolls up on the photo. */
export function Garage() {
  const [seen] = useState(() => { try { return !!sessionStorage.opened } catch { return false } })
  const done = () => { try { sessionStorage.opened = '1' } catch { /* storage blocked */ } }
  return (
    <svg className={'garage' + (seen ? ' is-open' : '')} viewBox="0 0 640 630" role="img"
      aria-label="Blue Maserati Quattroporte parked in front of the Perth city skyline">
      <clipPath id="house"><path d={HOUSE} /></clipPath>
      <g clipPath="url(#house)">
        <image href={photo} x="0" y="6" width="640" height="622" preserveAspectRatio="xMidYMid slice" />
        <g className="door" onAnimationEnd={done}>
          <rect y="-60" width="640" height="670" fill="#fff" />
          <path d="M172 290H468M172 372H468" stroke="#000" strokeWidth="38" strokeLinecap="round" />
          <path d="M288 490H352" stroke="#000" strokeWidth="28" strokeLinecap="round" />
          <circle cx="200" cy="490" r="50" fill="#7b1126" /><circle cx="440" cy="490" r="50" fill="#7b1126" />
        </g>
      </g>
      <path d={HOUSE} fill="none" stroke="#000" strokeWidth="44" strokeLinejoin="round" />
    </svg>
  )
}
