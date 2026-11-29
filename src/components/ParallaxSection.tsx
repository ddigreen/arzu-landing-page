import { ReactNode, useEffect, useRef, useState } from "react";
import { getImageForWidth } from "@/lib/responsive-images";

interface Props {
  children: ReactNode;
  image: string;
  overlay?: string;
}

const ParallaxSection = ({ children, image, overlay = "bg-foreground/60" }: Props) => {
  const container = useRef<HTMLDivElement>(null);
  const [backgroundImage, setBackgroundImage] = useState<string>();

  useEffect(() => {
    let visible = false;
    const updateSource = () => {
      if (visible) {
        setBackgroundImage(getImageForWidth(image, window.innerWidth * window.devicePixelRatio));
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        visible = true;
        updateSource();
        observer.disconnect();
      }
    }, { rootMargin: "300px" });
    if (container.current) observer.observe(container.current);
    window.addEventListener("resize", updateSource);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateSource);
    };
  }, [image]);

  return (
    <div ref={container} className="relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-fixed"
        style={{ backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined }}
      />
      <div className={`absolute inset-0 ${overlay}`} />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export default ParallaxSection;
