import { cn } from "cn";
import { getImageProps } from "next/image";

interface BannerProps {
  mobileSrc: string;
  desktopSrc: string;
  alt: string;
  priority?: boolean;
  className?: string;
}

// Uses <picture> so the browser downloads only the image for the current viewport.
const Banner = ({
  mobileSrc,
  desktopSrc,
  alt,
  priority,
  className,
}: BannerProps) => {
  const { props: desktop } = getImageProps({
    src: desktopSrc,
    alt,
    width: 1344,
    height: 756,
    sizes: "(min-width: 1280px) 1200px, 100vw",
  });
  const { props: mobile } = getImageProps({
    src: mobileSrc,
    alt,
    width: 0,
    height: 0,
    sizes: "100vw",
    priority,
  });

  return (
    <picture>
      <source
        media="(min-width: 48rem)"
        srcSet={desktop.srcSet}
        sizes={desktop.sizes}
      />
      <img
        {...mobile}
        alt={alt}
        className={cn(
          "h-auto w-full md:aspect-video md:rounded-3xl md:object-cover",
          className,
        )}
      />
    </picture>
  );
};

export default Banner;
