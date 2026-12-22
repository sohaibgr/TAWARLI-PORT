import type { ProjectItem } from '../types/site';

/**
 * ============================================================================
 * TAWARLI PORTFOLIO DATA — SINGLE SOURCE OF TRUTH
 * ============================================================================
 *
 * HOW TO ADD A NEW PROJECT:
 * 1. Save your project screenshot in `/src/assets/images/` (or `/public/assets/`).
 * 2. Copy one of the project objects below and paste it at the top of `PROJECTS`.
 * 3. Update `id`, `category` ('websites' | 'marketing' | 'design' | 'ecommerce' | 'applications'),
 *    `title`, `shortDescription`, `overview`, `technologies`, `deliverables`, and `image`.
 * 4. Set `isDemo: false` for real launched projects.
 * 5. Add `liveUrl: 'https://...'` if you want a "Live Preview" link button displayed.
 *
 * NOTE: Current entries are clearly labeled demonstration placeholders only.
 * No clients, testimonials, or business statistics are invented.
 */
export const PROJECTS: ProjectItem[] = [
  {
    id: 'aurora-architectural-platform',
    isDemo: true,
    category: 'websites',
    categoryLabel: {
      en: 'Websites',
      fr: 'Sites Web',
      ar: 'المواقع الإلكترونية',
    },
    title: {
      en: 'Aurora Architectural Platform',
      fr: 'Plateforme Architecturale Aurora',
      ar: 'منصة أورورا المعمارية',
    },
    shortDescription: {
      en: 'Custom dark-mode portfolio and project exploration web interface engineered for modern studios.',
      fr: 'Interface web portfolio sur mesure en mode sombre conçue pour les studios contemporains.',
      ar: 'واجهة ويب مخصصة بالوضع الداكن لاستعراض المشاريع المعمارية والرقمية.',
    },
    overview: {
      en: 'A demonstration web engineering concept illustrating responsive grid systems, crisp typographic hierarchy, structured project views, and high-contrast visual pacing tailored to architecture and engineering brands.',
      fr: 'Un concept de démonstration illustrant des grilles responsives, une hiérarchie typographique précise, des fiches projets structurées et un rythme visuel à fort contraste.',
      ar: 'نموذج عرض توضيحي يجسد بنية شبكية متجاوبة، وتدرجاً طباعياً واضحاً، وعرضاً منظماً للمشاريع بتباين بصري عالٍ يلائم العلامات الهندسية والإبداعية.',
    },
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Web Development'],
    deliverables: {
      en: ['Responsive Web Architecture', 'Interactive Project Gallery', 'Performance-First Frontend', 'CMS-Ready Content Structure'],
      fr: ['Architecture Web Responsive', 'Galerie Projets Interactive', 'Frontend Orienté Performance', 'Structure Prête pour CMS'],
      ar: ['هيكلة ويب متجاوبة', 'معرض مشاريع تفاعلي', 'واجهة أمامية عالية الأداء', 'بنية محتوى جاهزة للإدارة'],
    },
    relatedService: 'web',
    image: '/src/assets/images/project_web_platform_1797847516364.jpg',
    imageAlt: {
      en: 'Dark minimalist architectural web platform displayed on a frameless studio monitor',
      fr: 'Plateforme web architecturale sombre affichée sur un écran de studio',
      ar: 'منصة ويب معمارية داكنة معروضة على شاشة استوديو حديثة',
    },
  },
  {
    id: 'monolith-luxury-storefront',
    isDemo: true,
    category: 'ecommerce',
    categoryLabel: {
      en: 'E-Commerce',
      fr: 'E-Commerce',
      ar: 'التجارة الإلكترونية',
    },
    title: {
      en: 'Monolith Commerce Concept',
      fr: 'Concept Boutique Monolith',
      ar: 'نموذج متجر مونوليث الإلكتروني',
    },
    shortDescription: {
      en: 'Minimalist online storefront experience designed for high-consideration product catalogs.',
      fr: 'Expérience de boutique en ligne minimaliste pensée pour des catalogues de produits exigeants.',
      ar: 'تجربة متجر إلكتروني راقية وبسيطة مصممة لعرض المنتجات المميزة بوضوح.',
    },
    overview: {
      en: 'A demonstration e-commerce interface highlighting streamlined product discovery, refined dark-surface photography presentation, clear variant selectors, and friction-free checkout flow architecture.',
      fr: 'Une interface e-commerce de démonstration mettant en avant la découverte produit fluide, une présentation photo sombre soignée et un parcours de commande clair.',
      ar: 'نموذج متجر إلكتروني يركز على سهولة استعراض المنتجات، وتقديم الصور على خلفيات داكنة أنيقة، وتجربة شراء واضحة وسلسة.',
    },
    technologies: ['E-Commerce UI', 'Responsive Storefront', 'Checkout UX', 'Catalog Design'],
    deliverables: {
      en: ['Custom Storefront UI', 'Product Catalog Structure', 'Mobile Checkout Flow', 'Conversion-Focused Layout'],
      fr: ['Interface Boutique Sur Mesure', 'Structure Catalogue Produits', 'Parcours Paiement Mobile', 'Mise en Page Orientée Conversion'],
      ar: ['تصميم واجهة متجر مخصصة', 'تنظيم كتالوج المنتجات', 'مسار شراء متوافق مع الجوال', 'تخطيط مصمم لتحسين التحويل'],
    },
    relatedService: 'ecommerce',
    image: '/src/assets/images/project_ecommerce_store_1797847516116.jpg',
    imageAlt: {
      en: 'Minimalist dark e-commerce storefront mockup shown on a matte black laptop resting on marble',
      fr: 'Maquette de boutique e-commerce sombre sur un ordinateur portable posé sur du marbre',
      ar: 'نموذج متجر إلكتروني داكن معروض على حاسوب محمول فوق رخام داكن',
    },
  },
  {
    id: 'aether-corporate-identity',
    isDemo: true,
    category: 'design',
    categoryLabel: {
      en: 'Design',
      fr: 'Design',
      ar: 'التصميم',
    },
    title: {
      en: 'Aether Visual Identity System',
      fr: 'Système d’Identité Visuelle Aether',
      ar: 'نظام الهوية البصرية إيثير',
    },
    shortDescription: {
      en: 'Complete brand guidelines, foil-edge stationery, and cohesive typographic identity system.',
      fr: 'Charte graphique complète, papeterie à tranche métallisée et système typographique cohérent.',
      ar: 'دليل هوية بصرية متكامل ومطبوعات احترافية ونظام طباعي متناسق.',
    },
    overview: {
      en: 'A demonstration graphic design showcase covering visual mark construction, color palette discipline, print stationery applications, and editorial brand documentation built for consistent multi-channel use.',
      fr: 'Une démonstration d’identité visuelle couvrant la construction du logo, la palette chromatique, la papeterie imprimée et la documentation de marque.',
      ar: 'عرض توضيحي للهوية البصرية يشمل بناء الشعار، وتنسيق الألوان، وتطبيقات المطبوعات، ودليل الاستخدام الموحد للعلامة التجارية.',
    },
    technologies: ['Brand Identity', 'Typography', 'Print Stationery', 'Guidelines'],
    deliverables: {
      en: ['Logo & Mark Geometry', 'Brand Guidelines Book', 'Business Stationery Suite', 'Color & Typography Rules'],
      fr: ['Géométrie du Logo', 'Livre de Charte Graphique', 'Suite Papeterie Corporate', 'Règles Couleurs & Typo'],
      ar: ['هندسة الشعار والرمز', 'دليل الهوية البصرية', 'تصميم المطبوعات الرسمية', 'قواعد الألوان والخطوط'],
    },
    relatedService: 'design',
    image: '/src/assets/images/project_brand_identity_1797847516964.jpg',
    imageAlt: {
      en: 'Dark brand identity stationery with electric blue edges and guidelines book on slate stone',
      fr: 'Papeterie d’identité visuelle sombre avec bordures bleu électrique et livre de charte',
      ar: 'هوية بصرية داكنة بحواف زرقاء كهربائية ودليل علامة تجارية على حجر أردوازي',
    },
  },
  {
    id: 'meridian-growth-architecture',
    isDemo: true,
    category: 'marketing',
    categoryLabel: {
      en: 'Marketing',
      fr: 'Marketing',
      ar: 'التسويق',
    },
    title: {
      en: 'Meridian Digital Strategy Hub',
      fr: 'Stratégie Digitale Meridian',
      ar: 'منظومة التسويق الرقمي ميريديان',
    },
    shortDescription: {
      en: 'Full-funnel digital presence framework connecting positioning, content direction, and analytics.',
      fr: 'Cadre de présence digitale complet reliant positionnement, contenu et analyse.',
      ar: 'إطار عمل متكامل للحضور الرقمي يربط التموضع وصناعة المحتوى والتحليلات.',
    },
    overview: {
      en: 'A demonstration marketing framework illustrating how channel architecture, audience segmentation, editorial calendars, and measurement dashboards align to guide sustainable brand growth.',
      fr: 'Un cadre de démonstration illustrant l’alignement entre architecture de canaux, segmentation d’audience, calendrier éditorial et suivi analytique.',
      ar: 'نموذج استراتيجي يوضح تكامل القنوات الرقمية وتحديد الجمهور وتخطيط المحتوى ولوحات قياس الأداء لدعم نمو العلامة التجارية.',
    },
    technologies: ['Digital Strategy', 'Content Planning', 'Funnel Design', 'Analytics'],
    deliverables: {
      en: ['Channel Strategy Map', 'Content & Funnel Plan', 'Audience Persona Matrix', 'KPI Tracking Framework'],
      fr: ['Carte des Canaux', 'Plan Contenu & Tunnel', 'Matrice d’Audiences', 'Cadre de Suivi KPI'],
      ar: ['خارطة القنوات الرقمية', 'خطة المحتوى ومسار التحويل', 'تحليل شرائح الجمهور', 'إطار قياس مؤشرات الأداء'],
    },
    relatedService: 'marketing',
    image: '/src/assets/images/project_digital_marketing_1797847517850.jpg',
    imageAlt: {
      en: 'Modern dark glass strategy room screen displaying abstract glowing blue growth curves',
      fr: 'Écran de salle stratégique sombre affichant des courbes de croissance bleues',
      ar: 'شاشة عرض في غرفة استراتيجية داكنة تظهر منحنيات تحليلية زرقاء مضيئة',
    },
  },
  {
    id: 'nova-aurora-paid-social',
    isDemo: true,
    category: 'marketing',
    categoryLabel: {
      en: 'Marketing',
      fr: 'Marketing',
      ar: 'التسويق',
    },
    title: {
      en: 'Nova & Aurora Paid Social Suite',
      fr: 'Suite Social Ads Nova & Aurora',
      ar: 'حملة إعلانات اجتماعية نوفا وأورورا',
    },
    shortDescription: {
      en: 'High-contrast mobile-first ad creative direction engineered for Meta and Instagram placements.',
      fr: 'Direction créative publicitaire mobile à fort contraste pensée pour Meta et Instagram.',
      ar: 'توجه إبداعي عالي التباين لإعلانات الجوال مخصص لمنصات ميتا وإنستغرام.',
    },
    overview: {
      en: 'A demonstration media buying creative set designed around thumb-stopping visual framing, concise product focus, structured A/B testing variants, and clean vertical placement formatting.',
      fr: 'Une série créative de démonstration conçue pour capter l’attention sur mobile, structurer les variantes A/B et respecter les formats verticaux.',
      ar: 'مجموعة تصاميم إعلانية تجريبية مصممة لجذب الانتباه على الهواتف الذكية وتسهيل اختبارات الأداء بمقاسات عمودية متناسقة.',
    },
    technologies: ['Meta Ads', 'Instagram Reels', 'Media Buying', 'Creative Testing'],
    deliverables: {
      en: ['Meta & IG Ad Formats', 'Creative Concept Variations', 'Audience Targeting Plan', 'Campaign Structure Blueprint'],
      fr: ['Formats Ads Meta & IG', 'Variantes Créatives', 'Plan de Ciblage', 'Structure de Campagne'],
      ar: ['تصاميم إعلانات ميتا وإنستغرام', 'نسخ إبداعية للاختبار', 'خطة استهداف الجمهور', 'هيكلة إدارة الحملة'],
    },
    relatedService: 'media-buying',
    image: '/src/assets/images/project_advertising_campaign_1797847518665.jpg',
    imageAlt: {
      en: 'Two matte black smartphones displaying electric blue framed product ad creatives',
      fr: 'Deux smartphones noirs affichant des créations publicitaires encadrées de bleu électrique',
      ar: 'هاتفان باللون الأسود المطفي يعرضان إعلانات منتجات بإطارات زرقاء مضيئة',
    },
  },
  {
    id: 'chronos-mobile-workspace',
    isDemo: true,
    category: 'applications',
    categoryLabel: {
      en: 'Applications',
      fr: 'Applications',
      ar: 'التطبيقات',
    },
    title: {
      en: 'Chronos Mobile App Concept',
      fr: 'Concept Application Mobile Chronos',
      ar: 'نموذج تطبيق كرونوس للجوال',
    },
    shortDescription: {
      en: 'Clean mobile workspace UI balancing dark chrome navigation with high-readability light cards.',
      fr: 'Interface mobile épurée équilibrant navigation sombre et cartes lisibles.',
      ar: 'واجهة تطبيق جوال أنيقة تجمع بين التنقل الداكن والبطاقات الواضحة.',
    },
    overview: {
      en: 'A demonstration mobile application design showcasing thumb-friendly bottom navigation, structured progress views, tactile card contrast, and scalable cross-platform component architecture.',
      fr: 'Un design d’application mobile de démonstration mettant en valeur la navigation inférieure ergonomique, le contraste lisible et des composants réutilisables.',
      ar: 'تصميم تجريبي لتطبيق جوال يبرز سهولة التنقل بيد واحدة ووضوح عرض المهام وبنية مكونات قابلة للتوسع عبر المنصات.',
    },
    technologies: ['Mobile UI/UX', 'Cross-Platform', 'Design System', 'Prototyping'],
    deliverables: {
      en: ['iOS & Android UI Kit', 'Interactive Prototype Flow', 'Navigation Architecture', 'Design Token System'],
      fr: ['Kit UI iOS & Android', 'Parcours Prototype Interactif', 'Architecture de Navigation', 'Système de Tokens Design'],
      ar: ['نظام واجهات iOS و Android', 'تدفق نموذج أولي تفاعلي', 'هيكلة التنقل داخل التطبيق', 'توثيق عناصر التصميم'],
    },
    relatedService: 'mobile',
    image: '/src/assets/images/project_mobile_app_1797847518746.jpg',
    imageAlt: {
      en: 'Titanium smartphone resting on dark basalt showing a clean mobile workspace interface',
      fr: 'Smartphone en titane posé sur du basalte affichant une interface mobile épurée',
      ar: 'هاتف ذكي بإطار تيتانيوم فوق حجر داكن يعرض واجهة تطبيق حديثة',
    },
  },
];

/** Backwards-compatible alias for any module importing DEMO_PROJECTS. */
export const DEMO_PROJECTS = PROJECTS;
