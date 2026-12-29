export function getVideoFilterCss(filterName?: string): string {
  switch (filterName) {
    case 'Grayscale':
      return 'grayscale(100%)';
    case 'Sepia':
      return 'sepia(100%)';
    case 'Vintage':
      return 'sepia(50%) contrast(120%) brightness(90%) saturate(80%)';
    case 'Cinematic':
      return 'contrast(130%) saturate(110%) brightness(95%)';
    case 'Cyberpunk':
      return 'invert(15%) hue-rotate(180deg) saturate(200%) contrast(140%)';
    case 'Warm Glow':
      return 'sepia(30%) saturate(140%) brightness(105%)';
    default:
      return 'none';
  }
}
