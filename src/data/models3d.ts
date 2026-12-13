export interface Model3DAsset {
  slug: string;
  name: string;
  shortLabel: string;
  categoryLabel: string;
  packaging: string;
  formFactor: 'bag' | 'bucket';
  modelPath: string;
  fallbackImage: string;
  fallbackAlt: string;
  accentColor: string;
  summary: string;
}

export const MODELS_3D: Model3DAsset[] = [
  {
    slug: 'colmet-tile-adhesive-type-2-grey',
    name: 'Colmet Tile Adhesive Type-2 Grey',
    shortLabel: 'Type-2 Grey',
    categoryLabel: 'Tile Adhesives',
    packaging: '20 kg bag',
    formFactor: 'bag',
    modelPath: '/assets/models/colmet-tile-adhesive-type-2-grey.glb',
    fallbackImage: '/assets/images/products/colmet-tile-adhesive-type-2-grey.webp',
    fallbackAlt: 'Colmet Tile Adhesive Type-2 Grey 20 kg bag',
    accentColor: '#24398f',
    summary: 'Polymer modified adhesive for wall and floor tile installation in grey shade.',
  },
  {
    slug: 'colmet-tile-adhesive-type-3-white',
    name: 'Colmet Tile Adhesive Type-3 White',
    shortLabel: 'Type-3 White',
    categoryLabel: 'Marble & Stone Fixing',
    packaging: '20 kg bag',
    formFactor: 'bag',
    modelPath: '/assets/models/colmet-tile-adhesive-type-3-white.glb',
    fallbackImage: '/assets/images/products/colmet-tile-adhesive-type-3-white.webp',
    fallbackAlt: 'Colmet Tile Adhesive Type-3 White 20 kg bag',
    accentColor: '#d98218',
    summary: 'Polymer modified white adhesive for interior and exterior tile and marble fixing.',
  },
  {
    slug: 'colmet-tile-adhesive-type-1-grey',
    name: 'Colmet Tile Adhesive Type-1 Grey',
    shortLabel: 'Type-1 Grey',
    categoryLabel: 'Tile Adhesives',
    packaging: '20 kg bag',
    formFactor: 'bag',
    modelPath: '/assets/models/colmet-tile-adhesive-type-1-grey.glb',
    fallbackImage: '/assets/images/products/colmet-tile-adhesive-type-1-grey.webp',
    fallbackAlt: 'Colmet Tile Adhesive Type-1 Grey 20 kg bag',
    accentColor: '#e8641c',
    summary: 'Polymer modified adhesive for wall and floor tiles, supplied in grey shade.',
  },
  {
    slug: 'colmet-tile-adhesive-type-4-grey',
    name: 'Colmet Tile Adhesive Type-4 Grey',
    shortLabel: 'Type-4 Grey',
    categoryLabel: 'Tile Adhesives',
    packaging: '20 kg bag',
    formFactor: 'bag',
    modelPath: '/assets/models/colmet-tile-adhesive-type-4-grey.glb',
    fallbackImage: '/assets/images/products/colmet-tile-adhesive-type-4-grey.webp',
    fallbackAlt: 'Colmet Tile Adhesive Type-4 Grey 20 kg bag',
    accentColor: '#0f766e',
    summary: 'Polymer modified adhesive in grey shade for interior and exterior applications.',
  },
  {
    slug: 'colmet-aac-blocks-laying-adhesive',
    name: 'Colmet AAC Blocks Laying Adhesive',
    shortLabel: 'AAC Block XD-400BL',
    categoryLabel: 'Construction Chemicals',
    packaging: '25 kg bag',
    formFactor: 'bag',
    modelPath: '/assets/models/colmet-aac-blocks-laying-adhesive.glb',
    fallbackImage: '/assets/images/products/colmet-aac-blocks-laying-adhesive.webp',
    fallbackAlt: 'Colmet AAC Blocks Laying Adhesive XD-400BL 25 kg bag',
    accentColor: '#475569',
    summary: 'High performance polymer modified adhesive designed for interior and exterior AAC block masonry.',
  },
  {
    slug: 'colmet-type-5-epoxy-grout-kit',
    name: 'Colmet Type-5 Epoxy Grout Kit',
    shortLabel: 'Epoxy Grout XDR300R2T',
    categoryLabel: 'Tile Grouts & Epoxy',
    packaging: '5 kg kit',
    formFactor: 'bucket',
    modelPath: '/assets/models/colmet-type-5-epoxy-grout-kit.glb',
    fallbackImage: '/assets/images/products/colmet-type-5-epoxy-grout-kit.webp',
    fallbackAlt: 'Colmet Type-5 Epoxy Grout Kit XDR300R2T 5 kg bucket',
    accentColor: '#d98218',
    summary: 'Three-component epoxy grout kit providing chemical and stain resistance for tile joints 1.5mm to 15mm.',
  },
  {
    slug: 'colmet-damp-proof-protect',
    name: 'Colmet Damp Proof Protect',
    shortLabel: 'Damp Proof XDP-301',
    categoryLabel: 'Construction Chemicals',
    packaging: '1 kg bucket',
    formFactor: 'bucket',
    modelPath: '/assets/models/colmet-damp-proof-protect.glb',
    fallbackImage: '/assets/images/products/colmet-damp-proof-protect.webp',
    fallbackAlt: 'Colmet Damp Proof Protect XDP-301 1 kg bucket',
    accentColor: '#e8641c',
    summary: 'Single component elastomeric acrylic polymer waterproofing coating for exterior damp protection.',
  },
];
