import { Image } from "@/components/ui/image";

export default function PageHero({ title, subtitle, image, eyebrow }) {
  return (
    <section className="relative flex h-[46vh] min-h-[300px] items-center justify-center overflow-hidden">
      {image ? (
        <Image src={image} fittingType="fill" className="absolute inset-0 h-full w-full" alt="" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#7a0a14] to-[#c82333]" />
      )}
      <div className="hero-overlay absolute inset-0" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center text-white">
        {eyebrow && (
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-white/90">{eyebrow}</p>
        )}
        <h1 className="text-3xl font-extrabold sm:text-4xl md:text-5xl">{title}</h1>
        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/90 sm:text-lg">{subtitle}</p>
        )}
      </div>
    </section>
  );
}