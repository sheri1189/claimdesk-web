/* eslint-disable @next/next/no-img-element */
export function Phone({ src, alt, className = '', priority }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={`relative mx-auto w-full max-w-[260px] rounded-[2.4rem] border-[7px] border-[#0b1324] bg-[#0b1324] shadow-2xl ${className}`}>
      <span className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-[#0b1324]" aria-hidden />
      <div className="aspect-[9/19] overflow-hidden rounded-[1.8rem] bg-[#f2f4fb]">
        <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} className="w-full object-cover object-top" />
      </div>
    </div>
  );
}
