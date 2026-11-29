# Responsive images

The original artwork stays in `src/assets/` and `public/`. Production components
reference generated WebP renditions in `src/assets/optimized/`; the original PNG
and JPEG files are no longer imported by those components.

Rebuild renditions after changing source artwork:

```sh
python3 -m pip install Pillow
python3 scripts/optimize-images.py
```

The script preserves aspect ratios, applies EXIF orientation, avoids enlarging
small source photographs, and regenerates `src/lib/responsive-images.ts`. Keep
the generated TypeScript file and binary renditions together in version control.

Use `getResponsiveImage(image)` on an `<img>` and provide a `sizes` attribute for
its actual layout. The returned `width` and `height` declare the source aspect
ratio; CSS still controls the rendered dimensions. Native `srcSet` lets the
browser choose its required resolution.

The first hero image is eager and has high fetch priority. Other slides create
their image only when first selected, then retain it for subsequent transitions.
Hero `sizes` accounts for `object-fit: cover` in a tall viewport, so the browser
does not choose an undersized wide image for a full-height mobile crop. Product
and recipe cards use lazy loading; dialog images load when their dialog opens.
Parallax backgrounds load near their section through `IntersectionObserver` and
choose a rendition for viewport width and pixel density.

On mobile, the first slide shows the entire existing landscape artwork with
`object-fit: contain`, keeping all letters of the brand visible. A blurred,
darkened presentation of that same image fills the remaining background. Both
use the same mobile rendition; no new image artwork is generated. The hero's
height stays stable when changing slides. Desktop keeps its original cover
presentation. Autoplay stops when reduced motion is requested.

The social preview is a 1200 × 630 JPEG. Small PNG favicons and the organization
image reuse the existing brand artwork without drawing a new logo.

## File-size verification

For the 21 source images used on the home page:

| Comparison | Bytes |
| --- | ---: |
| Source files | 13,187,168 |
| Largest generated WebP rendition of each source | 2,189,732 |
| First hero source PNG | 2,007,769 |
| First hero largest WebP, 1362 px | 146,874 |
| Previous favicon PNG | 3,060,060 |
| New 32 px favicon PNG | 2,427 |

The largest WebP renditions are 83.4% smaller in aggregate. This is a file-size
comparison, not a measured page-transfer or Lighthouse improvement. Actual
requests depend on viewport, pixel density, scroll position, and slider use.
