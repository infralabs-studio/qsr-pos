import { useState } from 'react'

/** Food photo with a lettered tile fallback when the file is missing or fails to load. */
export function FoodImage({ src, name, className = '' }: { src?: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div aria-hidden className={`grid place-items-center bg-marigold/30 text-5xl font-extrabold text-pine-deep ${className}`}>
        {name.charAt(0).toUpperCase()}
      </div>
    )
  }
  return <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />
}
