import { HERO_PHOTO_SIZES, type HeroPhoto } from "./heroPhoto";
import ResponsiveImage from "./ResponsiveImage";

/**
 * Fondo de las diapositivas 1 y 2. Las fotos son muy apaisadas (2,4:1) y su escena ocupa la mitad derecha. En
 * escritorio se muestran completas, apoyadas abajo y a la derecha: si llenaran todo el alto, las personas quedarían
 * detrás del título y las figuras se cortarían. Arriba se funden con el azul del héroe. En tableta y celular llenan
 * el fondo.
 */
const HeroPhotoBackground = ({ photo }: { photo: HeroPhoto }) => (
  <>
    <div className="absolute inset-0 lg:top-auto lg:aspect-[2560/1069] lg:min-h-[75%] lg:w-full lg:[mask-image:linear-gradient(to_bottom,transparent,black_26%)]">
      <ResponsiveImage
        src={photo.full}
        mobileSrc={photo.mobile}
        srcSet={photo.srcSet}
        sizes={HERO_PHOTO_SIZES}
        alt=""
        width={photo.width}
        height={photo.height}
        decoding="async"
        className="h-full w-full object-cover object-center md:object-[72%_center] lg:object-right"
      />
    </div>
    <div className="absolute inset-0 bg-gradient-to-b from-navy-900/85 via-navy-900/80 to-navy-900/40 lg:bg-gradient-to-r lg:from-navy-900 lg:from-10% lg:via-navy-900/75 lg:via-45% lg:to-transparent lg:to-70% xl:via-navy-900/60" />
    <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 via-transparent via-30% to-transparent" />
  </>
);

export default HeroPhotoBackground;
