import { cn } from "cn";
import { getImageProps } from "next/image";
import Link from "next/link";

interface BannerProps {
  mobileSrc: string;
  desktopSrc: string;
  alt: string;
  priority?: boolean;
  className?: string;
  link?: { href: string; label: string };
}

// Uses <picture> so the browser downloads only the image for the current viewport.
const Banner = ({
  mobileSrc,
  desktopSrc,
  alt,
  priority,
  className,
  link,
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

  const picture = (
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

  if (!link) return picture;

  return (
    <Link
      href={link.href}
      aria-label={`${alt}. ${link.label}`}
      className="focus-visible:ring-ring block rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      {picture}
    </Link>
  );
};

export default Banner;
