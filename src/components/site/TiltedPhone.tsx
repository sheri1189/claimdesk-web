/* eslint-disable @next/next/no-img-element */
/**
 * A phone lying at an angle, like a product shot. Pure CSS 3D, no image of a phone needed.
 * `frame` is the colour of the body. Change it here to recolour every tilted phone.
 */
const FRAME = 'linear-gradient(145deg, #7fa2ff 0%, #3b63ff 45%, #1b2fa8 100%)';
const EDGE = '#17269a';
// Stacked 1px shadows fake the thickness of the phone's side.
const THICK = Array.from({ length: 14 }, (_, i) => `${i + 1}px ${i + 1}px 0 ${EDGE}`).join(', ');

export function TiltedPhone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`[perspective:1800px] ${className}`}>
      <div
        className="relative mx-auto w-[210px] sm:w-[250px] lg:w-[290px]"
        style={{ transform: 'rotateX(54deg) rotateZ(-26deg)', transformStyle: 'preserve-3d', filter: 'drop-shadow(0 50px 40px rgba(2,6,40,.55))' }}
      >
        <div className="relative rounded-[2.4rem] p-[9px]" style={{ background: FRAME, boxShadow: `${THICK}, inset 0 0 0 1.5px rgba(255,255,255,.35)` }}>
          <span className="absolute left-1/2 top-[15px] z-10 h-[15px] w-[70px] -translate-x-1/2 rounded-full bg-[#0b1324]" aria-hidden />
          <span className="absolute -left-[3px] top-24 h-10 w-[3px] rounded-l bg-[#2a3fbf]" aria-hidden />
          <span className="absolute -right-[3px] top-32 h-16 w-[3px] rounded-r bg-[#2a3fbf]" aria-hidden />
          <div className="relative aspect-[9/19] overflow-hidden rounded-[1.9rem] bg-[#0b1324]">
            <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover object-top" />
            <span className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(115deg, rgba(255,255,255,.28) 0%, rgba(255,255,255,.06) 28%, transparent 42%)' }} aria-hidden />
          </div>
        </div>
      </div>
    </div>
  );
}
