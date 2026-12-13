export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  reference: string;
  validInfo: string;
  scope: string;
  image?: string;
  imageAlt?: string;
  verified: boolean;
  verificationNote: string;
}

export const COMPANY = {
  legalName: 'Drona Adhesives Private Limited',
  shortLegalName: 'Drona Adhesives (P) Ltd.',
  brand: 'COLMET',
  brandLine: 'Colmet Tile Adhesive',
  tagline: 'Engineered Tile Adhesives, Marble Fixing & Construction Chemicals',
  cin: 'U24100DL2010PTC208183',
  incorporatedDate: '13 September 2010',
  trademarkNumber: '2021980 (Class 1)',
  trademarkDate: '13 September 2010 (Sealed 15 March 2012)',
  isoStandard: 'ISO 9001:2015',
  isoCertificateNo: 'KDACQ202511060',
  isoRegistrar: 'KVQA Certification Services Pvt. Ltd.',
  isoIssueDate: '17 November 2025',
  isoValidUntil: '16 November 2028',
  isoScope: 'Manufacture and Supply of Tiles Adhesives and Build Care Solution',
  bisReference: 'IS 15477:2019',
  manufacturingLocation: 'Mundka, New Delhi, India',
  operationalAddress:
    'Plot No. 648/1, Kh. No. 648/1, Gali No. 1, Saini Vihar, Mundka, South West Delhi - 110041, India',
  registeredDocumentAddress:
    'New Plot at Khasra No. 648/2, Pole No. 17, Gali No. 1, Vill. Mundka, New Delhi - 110041, India',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=28.6808513,77.0341652',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3286.0832824715617!2d77.03416519999999!3d28.68085129999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d0500682f4785%3A0xd98ce7d5cf0a910a!2sDrona%20adhesives%20pvt%20Ltd!5e1!3m2!1sen!2sin!4v1790320489331!5m2!1sen!2sin',
  phones: [
    { display: '+91 9818437138', href: 'tel:+919818437138', primary: true },
    { display: '+91 9818347236', href: 'tel:+919818347236', primary: false },
  ],
  whatsappNumberRaw: '919818437138',
  whatsappDisplay: '+91 9818437138',
  email: 'dronaadhesive011@gmail.com',
  website: 'https://www.dronaadhesive.com',
  logo: {
    webp: '/assets/logos/drona-colmet-logo.webp',
    png: '/assets/logos/drona-colmet-logo.png',
    width: 1600,
    height: 548,
    alt: 'Drona Adhesives Private Limited — COLMET Tile Adhesive official logo',
  },
  overview:
    'Drona Adhesives Private Limited is an Indian manufacturer and supplier of polymer-modified tile adhesives, marble and stone fixing solutions, tile grouts, waterproofing compounds, and construction chemicals under the registered brand COLMET.',
  manufacturingFocus:
    'Operating from its manufacturing facility in Mundka, New Delhi, Drona Adhesives supplies architects, builders, real estate developers, contractors, masons, and building material dealers across India.',
  audiences: [
    {
      title: 'Construction Contractors',
      slug: 'contractors',
      summary:
        'Consistent workability, thin-bed and thick-bed polymer-modified formulations, and dependable bag-to-bag performance for site execution.',
      recommendedFocus: 'Type-1 through Type-4 Tile Adhesives, Epoxy Grouts, AAC Block Adhesive',
    },
    {
      title: 'Architects & Specifiers',
      slug: 'architects',
      summary:
        'ISO 9001:2015 quality management and systems formulated in accordance with IS 15477:2019 for interior, exterior, stone, and wet-area specifications.',
      recommendedFocus: 'Type-3 / Type-4 White Marble Adhesives, Stain-Proof Epoxy Grouts, Primers',
    },
    {
      title: 'Builders & Real Estate Developers',
      slug: 'developers',
      summary:
        'End-to-end project supply covering AAC block masonry, integral waterproofing admixtures, interior/exterior tiling, and floor hardeners.',
      recommendedFocus: 'XD-400BL Block Adhesive, AW+111 Waterproofing, FH-R375 Floor Hardener',
    },
    {
      title: 'Building Material Dealers & Distributors',
      slug: 'dealers',
      summary:
        'Comprehensive 19-SKU COLMET portfolio spanning 250 gm retail packs to 25 kg contractor bags with direct manufacturer dispatch from Delhi.',
      recommendedFocus: 'Full COLMET range across Adhesives, Grouts, and Waterproofing Chemicals',
    },
    {
      title: 'Masons & Applicators',
      slug: 'masons',
      summary:
        'Smooth trowelability, low-sag formulations, and clean packaging instructions tailored for residential and commercial site crews.',
      recommendedFocus: 'Type-1 & Type-2 Adhesives, One Pack Water Resistant Grout',
    },
    {
      title: 'Government & Institutional Works',
      slug: 'institutional',
      summary:
        'Company literature notes experience working with PWD, CPWD, and NDMC procurement ecosystems; documentary approvals are available on formal request.',
      recommendedFocus: 'IS 15477:2019 compliant formulations & ISO 9001:2015 manufacturing records',
    },
  ],
  certifications: [
    {
      id: 'iso-9001-2015',
      title: 'ISO 9001:2015 Quality Management System',
      issuer: 'KVQA Certification Services Pvt. Ltd.',
      reference: 'Certificate No. KDACQ202511060',
      validInfo: 'Issued 17 Nov 2025 · Valid until 16 Nov 2028',
      scope: 'Manufacture and Supply of Tiles Adhesives and Build Care Solution',
      image: '/assets/images/certifications/iso-9001-2015-certificate.webp',
      imageAlt: 'ISO 9001:2015 Certificate of Registration for M/S Drona Adhesives Private Limited',
      verified: true,
      verificationNote: 'Verified from published certificate image on dronaadhesive.com',
    },
    {
      id: 'incorporation',
      title: 'Certificate of Incorporation',
      issuer: 'Registrar of Companies, Delhi (Ministry of Corporate Affairs)',
      reference: 'CIN: U24100DL2010PTC208183',
      validInfo: 'Incorporated 13 September 2010',
      scope: 'Drona Adhesives Private Limited corporate registration',
      image: '/assets/images/certifications/certificate-of-incorporation.webp',
      imageAlt: 'Certificate of Incorporation of Drona Adhesives Private Limited',
      verified: true,
      verificationNote: 'Verified from published certificate image on dronaadhesive.com',
    },
    {
      id: 'trademark-colmet',
      title: 'COLMET® Registered Trade Mark',
      issuer: 'Trade Marks Registry, Government of India',
      reference: 'Trade Mark No. 2021980 · Class 1',
      validInfo: 'Registered w.e.f. 13 September 2010 (Sealed 15 March 2012)',
      scope: 'Vinod Lata, Trading as Drona Adhesives Pvt. Ltd.',
      image: '/assets/images/certifications/colmet-trademark-certificate.webp',
      imageAlt: 'COLMET Trade Mark Registration Certificate No. 2021980',
      verified: true,
      verificationNote: 'Verified from published certificate image on dronaadhesive.com',
    },
    {
      id: 'bis-is-15477',
      title: 'BIS IS 15477:2019 Formulation Alignment',
      issuer: 'Bureau of Indian Standards (Referenced Standard)',
      reference: 'Standard Reference: IS 15477:2019',
      validInfo: 'Referenced across company & packaging documentation',
      scope: 'Products manufactured in accordance with BIS IS 15477:2019 guidelines for tile adhesives',
      verified: false,
      verificationNote:
        'Stated on client website and packaging; independent third-party BIS test reports are queued for client upload.',
    },
    {
      id: 'cpwd-pwd-ndmc',
      title: 'Public Works & Institutional Supply Claims (CPWD / PWD / NDMC)',
      issuer: 'Central / State Public Works Departments',
      reference: 'Approval documentation on request',
      validInfo: 'Client-stated credential',
      scope: 'Client states approval with CPWD and working relationships with PWD & NDMC projects',
      verified: false,
      verificationNote:
        'Stated in existing website text; scanned approval letters are pending client submission for public display.',
    },
  ] as CertificationItem[],
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${COMPANY.whatsappNumberRaw}?text=${encodeURIComponent(message)}`;
}
