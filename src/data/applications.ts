export interface ApplicationSolution {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  substrates: string[];
  recommendedSlugs: string[];
}

export const APPLICATIONS: ApplicationSolution[] = [
  {
    id: 'residential-tile-installation',
    title: 'Residential Tile Installation',
    subtitle: 'Interior Floors & Living Spaces',
    summary:
      'Polymer-modified thin-bed tile adhesives engineered for ceramic and vitrified tile installations across residential rooms, kitchens, and corridors.',
    substrates: ['Cementitious Screed', 'Plastered Masonry', 'Ceramic & Vitrified Tiles'],
    recommendedSlugs: [
      'colmet-tile-adhesive-type-1-grey',
      'colmet-tile-adhesive-type-2-grey',
      'colmet-one-pack-water-resistant-tile-grout',
    ],
  },
  {
    id: 'commercial-flooring',
    title: 'Commercial & Industrial Flooring',
    subtitle: 'Heavy Traffic Zones, Warehouses & Workshops',
    summary:
      'High-durability adhesives, chemical-resistant epoxy grouts, and non-metallic dry shake floor hardeners designed for demanding commercial slabs.',
    substrates: ['Fresh Concrete Slabs', 'Commercial Vitrified Tiles', 'Heavy-Traffic Floors'],
    recommendedSlugs: [
      'colmet-floor-hardener-non-metallic',
      'colmet-epoxy-xdrb-stain-proof-grout',
      'colmet-tile-adhesive-type-4-grey',
    ],
  },
  {
    id: 'wall-tile-fixing',
    title: 'Wall Tile Fixing & Wet Areas',
    subtitle: 'Bathrooms, Kitchens & Low-Absorption Porcelain',
    summary:
      'Consistent polymer-modified wall adhesives paired with acrylic back-tile priming and stain-proof grouting for wet-area performance.',
    substrates: ['Cement Plaster', 'Porcelain & Vitrified Wall Tiles', 'Wet-Area Tile Joints'],
    recommendedSlugs: [
      'colmet-tile-adhesive-type-2-white',
      'colmet-back-tile-primer',
      'colmet-type-5-epoxy-grout-kit',
    ],
  },
  {
    id: 'marble-and-stone-fixing',
    title: 'Marble & Natural Stone Fixing',
    subtitle: 'White Polymer-Modified Bedding Systems',
    summary:
      'White-shade polymer-modified adhesives specially suited for marble, granite, and light natural stone installations indoors and outdoors.',
    substrates: ['Natural Marble', 'Granite & Natural Stone', 'Interior & Exterior Masonry'],
    recommendedSlugs: [
      'colmet-tile-adhesive-type-3-white',
      'colmet-tile-adhesive-type-4-white',
      'colmet-grout-admix',
    ],
  },
  {
    id: 'exterior-applications',
    title: 'Exterior Facades & Paving',
    subtitle: 'Weather-Exposed Walls, Balconies & Terraces',
    summary:
      'Exterior-grade Type-3 and Type-4 polymer-modified adhesives and elastomeric acrylic damp protection for masonry exposed to Indian climatic cycles.',
    substrates: ['Exterior Masonry Walls', 'Parapets & Chajjas', 'Exterior Stone & Tile Cladding'],
    recommendedSlugs: [
      'colmet-tile-adhesive-type-3-grey',
      'colmet-tile-adhesive-type-4-grey',
      'colmet-damp-proof-protect',
    ],
  },
  {
    id: 'waterproofing-applications',
    title: 'Waterproofing & Concrete Repairs',
    subtitle: 'Integral Admixtures, Acrylic Coatings & SBR Latex',
    summary:
      'Complete waterproofing chemistry spanning integral concrete/plaster admixtures, SBR latex bonding slurries, and exterior elastomeric damp-proofing.',
    substrates: ['Concrete Casting & Plaster', 'Repair Mortars', 'Damp-Prone Exterior Masonry'],
    recommendedSlugs: [
      'colmet-cem-bond-aw-111-5kg',
      'colmet-sbr-latex-wp-111-5kg',
      'colmet-damp-proof-protect',
    ],
  },
  {
    id: 'aac-block-construction',
    title: 'AAC Block Masonry Construction',
    subtitle: 'Thin-Joint Polymer Block Laying',
    summary:
      'Ready-to-mix polymer-modified block laying adhesive engineered for strong, durable bonding in interior and exterior AAC block wall construction.',
    substrates: ['Autoclaved Aerated Concrete (AAC) Blocks', 'Interior & Exterior Block Walls'],
    recommendedSlugs: [
      'colmet-aac-blocks-laying-adhesive',
      'colmet-cem-bond-aw-111-1kg',
    ],
  },
];
