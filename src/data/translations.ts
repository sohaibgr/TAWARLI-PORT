import type { Language, ProcessStep, ProjectCategory, ServiceItem, WhyChooseItem } from '../types/site';

export interface TranslationContent {
  nav: {
    home: string;
    about: string;
    services: string;
    projects: string;
    founder: string;
    contact: string;
    startProject: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    kicker: string;
    headlineLine1: string;
    headlineLine2: string;
    subheadline: string;
    description: string;
    ctaServices: string;
    ctaStart: string;
    studioCaption: string;
    scrollHint: string;
  };
  about: {
    kicker: string;
    titleLine1: string;
    titleLine2: string;
    description1: string;
    description2: string;
    pillars: { word: string; note: string }[];
  };
  services: {
    kicker: string;
    title: string;
    subtitle: string;
    discoverAction: string;
    inquireAction: string;
    modal: {
      overviewTitle: string;
      deliverablesTitle: string;
      technologiesTitle: string;
      idealForTitle: string;
      startAction: string;
      close: string;
    };
    items: ServiceItem[];
  };
  whyChoose: {
    kicker: string;
    title: string;
    subtitle: string;
    items: WhyChooseItem[];
  };
  portfolio: {
    kicker: string;
    title: string;
    subtitle: string;
    demoNotice: string;
    viewProject: string;
    livePreview: string;
    demoTag: string;
    emptyCategory: string;
    categories: { id: ProjectCategory; label: string }[];
    modal: {
      overviewTitle: string;
      deliverablesTitle: string;
      technologiesTitle: string;
      disclaimer: string;
      livePreview: string;
      requestSimilar: string;
      close: string;
    };
  };
  process: {
    kicker: string;
    title: string;
    subtitle: string;
    steps: ProcessStep[];
  };
  founder: {
    kicker: string;
    position: string;
    headline: string;
    description1: string;
    description2: string;
    portraitPendingTitle: string;
    portraitPendingBody: string;
    uploadPhoto: string;
    replacePhoto: string;
    removePhoto: string;
    uploadHint: string;
    connectCta: string;
    academic: {
      kicker: string;
      title: string;
      subtitle: string;
    };
    certifications: {
      kicker: string;
      title: string;
      subtitle: string;
      holderLabel: string;
      dateLabel: string;
      organizationLabel: string;
      viewCertificate: string;
      imagePendingTitle: string;
      imagePendingBody: string;
      uploadImage: string;
      replaceImage: string;
      removeImage: string;
      uploadHint: string;
      close: string;
    };
    experience: {
      kicker: string;
      title: string;
      subtitle: string;
    };
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    directChannelsTitle: string;
    emailLabel: string;
    whatsappLabel: string;
    locationLabel: string;
    activationNotice: string;
    chatOnWhatsApp: string;
    form: {
      fullName: string;
      fullNamePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      service: string;
      servicePlaceholder: string;
      description: string;
      descriptionPlaceholder: string;
      submit: string;
    };
    validation: {
      nameRequired: string;
      emailRequired: string;
      emailInvalid: string;
      phoneInvalid: string;
      serviceRequired: string;
      messageRequired: string;
    };
    success: {
      title: string;
      body: string;
      sendEmail: string;
      sendWhatsApp: string;
      newInquiry: string;
    };
  };
  footer: {
    navigation: string;
    services: string;
    connect: string;
    rights: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationContent> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      services: 'Services',
      projects: 'Projects',
      founder: 'Founder',
      contact: 'Contact',
      startProject: 'Start a Project',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    hero: {
      kicker: 'Digital Agency · Build. Grow. Innovate.',
      headlineLine1: 'YOUR IDEA.',
      headlineLine2: 'OUR CODE.',
      subheadline: 'WE BUILD YOUR DIGITAL FUTURE.',
      description:
        'We transform ideas into powerful digital experiences through technology, creativity and strategic marketing.',
      ctaServices: 'Explore Our Services',
      ctaStart: 'Start Your Project',
      studioCaption: 'TAWARLI Studio Identity · Official Brand Reference',
      scrollHint: 'Scroll to explore',
    },
    about: {
      kicker: 'About TAWARLI',
      titleLine1: 'MORE THAN AN AGENCY.',
      titleLine2: 'WE ARE YOUR DIGITAL PARTNER.',
      description1:
        'TAWARLI is a digital solutions brand dedicated to helping individuals, entrepreneurs and businesses build, grow and innovate in the digital world.',
      description2:
        'We combine technology, creativity and strategic thinking to transform ideas into meaningful digital experiences.',
      pillars: [
        {
          word: 'Build',
          note: 'Custom websites, online stores, and applications engineered with modern architecture and clean code.',
        },
        {
          word: 'Grow',
          note: 'Performance-driven marketing strategies, Meta advertising, and digital positioning focused on clarity.',
        },
        {
          word: 'Innovate',
          note: 'Forward-thinking brand identities and digital products structured for long-term scalability.',
        },
      ],
    },
    services: {
      kicker: 'Our Services',
      title: 'Seven disciplines, one digital partner.',
      subtitle:
        'From concept architecture to launch and campaign optimization, every capability is built to work together seamlessly.',
      discoverAction: 'Discover Service',
      inquireAction: 'Request this service',
      modal: {
        overviewTitle: 'Service Overview',
        deliverablesTitle: 'What Is Included',
        technologiesTitle: 'Tools & Focus Areas',
        idealForTitle: 'Ideal For',
        startAction: 'Start a Project',
        close: 'Close',
      },
      items: [
        {
          id: 'web',
          index: '01',
          title: 'Web Development',
          description:
            'Professional websites, landing pages, business websites and custom web solutions engineered for speed, clarity, and reliability.',
          deliverables: ['Custom Websites', 'Landing Pages', 'Business Portals'],
          detailsOverview:
            'We design and engineer responsive websites built on clean, maintainable code—optimized for visual precision, fast loading, accessibility, and seamless adaptation across desktop, tablet, and mobile devices.',
          technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Responsive SEO'],
          idealFor: ['Startups & Founders', 'Service Businesses', 'Personal Brands', 'Custom Platforms'],
        },
        {
          id: 'marketing',
          index: '02',
          title: 'Digital Marketing',
          description:
            'Digital strategies, online presence, brand growth and structured marketing solutions tailored to your audience.',
          deliverables: ['Digital Strategy', 'Brand Growth', 'Content Direction'],
          detailsOverview:
            'From positioning and audience research to channel planning and content frameworks, we build clear marketing systems that turn online attention into structured brand growth.',
          technologies: ['Channel Strategy', 'Content Frameworks', 'Funnel Planning', 'Analytics'],
          idealFor: ['Growing Brands', 'Local & Online Businesses', 'Product Launches'],
        },
        {
          id: 'design',
          index: '03',
          title: 'Graphic Design',
          description:
            'Visual identity, branding systems, advertising creatives and sharp creative content built to stand out.',
          deliverables: ['Brand Identity', 'Ad Creatives', 'Social Assets'],
          detailsOverview:
            'We craft cohesive visual identities, typography systems, advertising creatives, and social media visuals that give your brand a sharp, recognizable presence on every screen.',
          technologies: ['Logo Systems', 'Brand Guidelines', 'Ad Visuals', 'Typography'],
          idealFor: ['New Ventures', 'Rebranding Projects', 'Campaign Creatives'],
        },
        {
          id: 'media-buying',
          index: '04',
          title: 'Media Buying & Meta Ads',
          description:
            'Facebook and Instagram advertising, campaign management, audience targeting and disciplined performance optimization.',
          deliverables: ['Meta Campaigns', 'Audience Targeting', 'Ad Optimization'],
          detailsOverview:
            'Structured Facebook and Instagram ad campaigns covering campaign setup, audience segmentation, creative testing cycles, and ongoing budget optimization guided by clear tracking.',
          technologies: ['Meta Ads Manager', 'Instagram Placements', 'A/B Creative Tests', 'Pixel Setup'],
          idealFor: ['E-Commerce Stores', 'Lead Generation', 'Service Offers'],
        },
        {
          id: 'ecommerce',
          index: '05',
          title: 'E-Commerce & Online Stores',
          description:
            'Online store development, e-commerce solutions and streamlined digital commerce experiences built for conversion.',
          deliverables: ['Online Stores', 'Catalog Setup', 'Checkout UX'],
          detailsOverview:
            'End-to-end online stores focused on clean product presentation, organized catalogs, mobile-first browsing, and smooth checkout flows designed to reduce friction for buyers.',
          technologies: ['Storefront Architecture', 'Catalog Structure', 'Mobile Checkout', 'Order Flow'],
          idealFor: ['Retail Brands', 'Direct-to-Consumer', 'Physical-to-Digital Stores'],
        },
        {
          id: 'mobile',
          index: '06',
          title: 'Mobile Applications',
          description:
            'Modern mobile application design and development focused on intuitive navigation and responsive performance.',
          deliverables: ['App UI/UX', 'Cross-Platform', 'Interactive Prototypes'],
          detailsOverview:
            'User-focused mobile application interfaces and cross-platform builds structured around thumb-friendly navigation, crisp dark/light readability, and scalable component architecture.',
          technologies: ['UI/UX Systems', 'Interactive Prototypes', 'Cross-Platform', 'Design Tokens'],
          idealFor: ['Mobile Startups', 'Companion Apps', 'Booking & Service Apps'],
        },
        {
          id: 'digital-products',
          index: '07',
          title: 'Digital Products',
          description:
            'Digital resources, templates, educational products and downloadable solutions packaged for modern audiences.',
          deliverables: ['Templates', 'Digital Guides', 'Downloadable Kits'],
          detailsOverview:
            'We design, structure, and package downloadable templates, educational guides, and practical digital kits ready for clear online distribution and effortless customer use.',
          technologies: ['Template Systems', 'Editorial Design', 'Digital Packaging', 'Asset Kits'],
          idealFor: ['Creators & Educators', 'Consultants', 'Online Communities'],
        },
      ],
    },
    whyChoose: {
      kicker: 'Why Choose TAWARLI',
      title: 'Precision thinking behind every pixel and line of code.',
      subtitle:
        'We approach every project with structure, honest communication, and attention to the details that shape lasting digital brands.',
      items: [
        {
          index: '01',
          title: 'Creative Thinking',
          description: 'Distinctive visual direction and tailored concepts built around your brand instead of recycled templates.',
        },
        {
          index: '02',
          title: 'Strategic Approach',
          description: 'Every website, visual asset, and ad campaign is aligned with clear business objectives from day one.',
        },
        {
          index: '03',
          title: 'Modern Technology',
          description: 'Clean React, TypeScript, and modern web standards ensuring fast performance across mobile, tablet, and desktop.',
        },
        {
          index: '04',
          title: 'Customer-Focused Solutions',
          description: 'Direct collaboration, clear milestones, and digital experiences structured around real user behavior.',
        },
        {
          index: '05',
          title: 'Quality and Professionalism',
          description: 'Disciplined typography, responsive layouts, accessible contrast, and reliable engineering standards.',
        },
        {
          index: '06',
          title: 'Continuous Innovation',
          description: 'Adapting modern design tools, marketing practices, and digital product ideas to keep your brand moving forward.',
        },
      ],
    },
    portfolio: {
      kicker: 'Our Projects',
      title: 'Portfolio showcase.',
      subtitle:
        'Explore our visual direction and technical craft across websites, marketing, design, e-commerce, and applications.',
      demoNotice: 'Demo placeholders displayed below — real launched projects will be added directly in src/data/projects.ts.',
      viewProject: 'Project Details',
      livePreview: 'Live Project',
      demoTag: 'Demo Placeholder',
      emptyCategory: 'No projects are listed under this category yet.',
      categories: [
        { id: 'all', label: 'All' },
        { id: 'websites', label: 'Websites' },
        { id: 'marketing', label: 'Marketing' },
        { id: 'design', label: 'Design' },
        { id: 'ecommerce', label: 'E-commerce' },
        { id: 'applications', label: 'Applications' },
      ],
      modal: {
        overviewTitle: 'Concept Overview',
        deliverablesTitle: 'Included Scope',
        technologiesTitle: 'Technologies & Services',
        disclaimer: 'This is a clearly labeled demonstration placeholder illustrating TAWARLI design and engineering direction.',
        livePreview: 'Visit Live Project',
        requestSimilar: 'Build Something Similar',
        close: 'Close',
      },
    },
    process: {
      kicker: 'Our Work Process',
      title: 'From initial idea to launch and growth.',
      subtitle: 'A clear four-step workflow designed to keep every project transparent and focused.',
      steps: [
        {
          index: '01',
          title: 'Discover',
          description: "Understanding the client's idea, audience, and core objectives.",
        },
        {
          index: '02',
          title: 'Strategize',
          description: 'Planning the right digital architecture, creative direction, and roadmap.',
        },
        {
          index: '03',
          title: 'Create',
          description: 'Designing interfaces, producing brand creatives, and developing the project.',
        },
        {
          index: '04',
          title: 'Launch & Grow',
          description: 'Delivering the finished solution and supporting ongoing digital growth.',
        },
      ],
    },
    founder: {
      kicker: 'Founder',
      position: 'FOUNDER OF TAWARLI',
      headline: 'THE VISION BEHIND TAWARLI.',
      description1:
        'Sohaib Gourayi is the founder of TAWARLI, driven by a passion for digital innovation, technology, creativity and entrepreneurship.',
      description2:
        'His vision is to build a digital brand that helps individuals and businesses transform their ideas into successful digital projects.',
      portraitPendingTitle: 'Original Founder Portrait Slot',
      portraitPendingBody:
        'Only the TAWARLI studio brand image was attached in this session. Upload your original portrait to display it here authentically without any AI alteration.',
      uploadPhoto: 'Upload Original Portrait',
      replacePhoto: 'Replace Photo',
      removePhoto: 'Remove',
      uploadHint: 'Stored locally in your browser · Never modified',
      connectCta: 'Start a conversation',
      academic: {
        kicker: 'Academic Qualifications',
        title: 'Academic Background.',
        subtitle: 'University foundations in accounting, finance, auditing, and startup entrepreneurship.',
      },
      certifications: {
        kicker: 'Professional Certifications',
        title: 'Verified Professional Training.',
        subtitle: 'Continuous learning in digital marketing and technology supporting TAWARLI.',
        holderLabel: 'Certificate Holder',
        dateLabel: 'Completed',
        organizationLabel: 'Issued By',
        viewCertificate: 'View Certificate',
        imagePendingTitle: 'Original Certificate Image Slot',
        imagePendingBody:
          'No certificate image file was attached in this message. Upload the original HP LIFE – HP Foundation certificate image here to view it at full size without any alteration.',
        uploadImage: 'Upload Original Certificate',
        replaceImage: 'Replace Image',
        removeImage: 'Remove',
        uploadHint: 'Stored locally in your browser · Original image unchanged',
        close: 'Close',
      },
      experience: {
        kicker: 'Entrepreneurial Experience',
        title: 'Founded Initiatives.',
        subtitle: 'Independent ventures combining strategic thinking, auditing discipline, and digital execution.',
      },
    },
    contact: {
      kicker: 'Contact',
      title: "LET'S BUILD SOMETHING GREAT TOGETHER.",
      subtitle: "Have an idea or a project in mind? Let's turn your vision into reality.",
      directChannelsTitle: 'Direct Channels',
      emailLabel: 'Email',
      whatsappLabel: 'WhatsApp',
      locationLabel: 'Availability',
      activationNotice:
        'Our direct online contact form will be activated soon. You can still prepare your project brief below and send it immediately via WhatsApp or Email.',
      chatOnWhatsApp: 'Chat on WhatsApp',
      form: {
        fullName: 'Full Name',
        fullNamePlaceholder: 'Your full name',
        email: 'Email Address',
        emailPlaceholder: 'name@example.com',
        phone: 'Phone Number',
        phonePlaceholder: 'Your phone number',
        service: 'Service Required',
        servicePlaceholder: 'Select a service',
        description: 'Project Description',
        descriptionPlaceholder: 'Tell us about your idea, goals, and timeline...',
        submit: 'Prepare Project Inquiry',
      },
      validation: {
        nameRequired: 'Please enter your full name.',
        emailRequired: 'Please enter your email address.',
        emailInvalid: 'Please enter a valid email address.',
        phoneInvalid: 'Please enter a valid phone number.',
        serviceRequired: 'Please choose a service for your project.',
        messageRequired: 'Please describe your project (at least 15 characters).',
      },
      success: {
        title: 'Inquiry ready to send',
        body: 'The online contact form will be activated soon. Your project details are prepared — please click WhatsApp or Email below to send them directly.',
        sendEmail: 'Send via Email',
        sendWhatsApp: 'Send via WhatsApp',
        newInquiry: 'Submit another inquiry',
      },
    },
    footer: {
      navigation: 'Navigation',
      services: 'Services',
      connect: 'Connect',
      rights: 'All Rights Reserved.',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      about: 'À propos',
      services: 'Services',
      projects: 'Projets',
      founder: 'Fondateur',
      contact: 'Contact',
      startProject: 'Lancer un projet',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
    },
    hero: {
      kicker: 'Agence Digitale · Construire. Croître. Innover.',
      headlineLine1: 'VOTRE IDÉE.',
      headlineLine2: 'NOTRE CODE.',
      subheadline: 'NOUS CONSTRUISONS VOTRE AVENIR DIGITAL.',
      description:
        'Nous transformons vos idées en expériences digitales performantes grâce à la technologie, la créativité et le marketing stratégique.',
      ctaServices: 'Explorer nos services',
      ctaStart: 'Démarrer votre projet',
      studioCaption: 'Identité Studio TAWARLI · Référence Officielle',
      scrollHint: 'Défiler pour explorer',
    },
    about: {
      kicker: 'À propos de TAWARLI',
      titleLine1: 'PLUS QU’UNE AGENCE.',
      titleLine2: 'VOTRE PARTENAIRE DIGITAL.',
      description1:
        'TAWARLI est une marque de solutions digitales dédiée à accompagner les particuliers, entrepreneurs et entreprises pour construire, croître et innover dans le monde numérique.',
      description2:
        'Nous allions technologie, créativité et réflexion stratégique pour transformer chaque idée en une expérience digitale marquante.',
      pillars: [
        {
          word: 'Construire',
          note: 'Sites web sur mesure, boutiques en ligne et applications conçus avec une architecture moderne.',
        },
        {
          word: 'Croître',
          note: 'Stratégies marketing orientées performance, publicités Meta et positionnement digital clair.',
        },
        {
          word: 'Innover',
          note: 'Identités de marque ambitieuses et produits digitaux pensés pour évoluer durablement.',
        },
      ],
    },
    services: {
      kicker: 'Nos Services',
      title: 'Sept expertises, un seul partenaire digital.',
      subtitle:
        'De la conception à la mise en ligne et à l’optimisation des campagnes, chaque pôle travaille en cohérence.',
      discoverAction: 'Découvrir le service',
      inquireAction: 'Demander ce service',
      modal: {
        overviewTitle: 'Présentation du service',
        deliverablesTitle: 'Ce qui est inclus',
        technologiesTitle: 'Outils & axes clés',
        idealForTitle: 'Idéal pour',
        startAction: 'Lancer un projet',
        close: 'Fermer',
      },
      items: [
        {
          id: 'web',
          index: '01',
          title: 'Développement Web',
          description:
            'Sites web professionnels, pages d’atterrissage, sites d’entreprise et solutions sur mesure rapides et fiables.',
          deliverables: ['Sites Sur Mesure', 'Landing Pages', 'Portails Entreprise'],
          detailsOverview:
            'Nous concevons et développons des sites web responsives sur un code propre et maintenable, optimisés pour la rapidité, la lisibilité et une adaptation fluide sur tous les écrans.',
          technologies: ['React', 'TypeScript', 'Tailwind CSS', 'SEO Responsive'],
          idealFor: ['Startups & Fondateurs', 'Entreprises de services', 'Marques personnelles', 'Plateformes dédiées'],
        },
        {
          id: 'marketing',
          index: '02',
          title: 'Marketing Digital',
          description:
            'Stratégies digitales, présence en ligne, croissance de marque et plans marketing adaptés à votre audience.',
          deliverables: ['Stratégie Digitale', 'Croissance', 'Direction Éditoriale'],
          detailsOverview:
            'Du positionnement à la planification des canaux et du contenu, nous structurons des stratégies digitales claires pour développer votre visibilité durablement.',
          technologies: ['Stratégie Canaux', 'Contenu Éditorial', 'Architecture Tunnel', 'Analytics'],
          idealFor: ['Marques en croissance', 'Entreprises locales & web', 'Lancements produits'],
        },
        {
          id: 'design',
          index: '03',
          title: 'Design Graphique',
          description:
            'Identité visuelle, chartes de marque, créations publicitaires et contenus graphiques distinctifs.',
          deliverables: ['Identité Visuelle', 'Créas Ads', 'Visuels Sociaux'],
          detailsOverview:
            'Nous créons des identités visuelles cohérentes, des systèmes typographiques et des créations publicitaires conçus pour marquer les esprits sur chaque support.',
          technologies: ['Systèmes Logo', 'Chartes Graphiques', 'Créas Ads', 'Typographie'],
          idealFor: ['Nouveaux projets', 'Refonte de marque', 'Campagnes créatives'],
        },
        {
          id: 'media-buying',
          index: '04',
          title: 'Media Buying & Meta Ads',
          description:
            'Publicités Facebook et Instagram, gestion de campagnes, ciblage d’audience et optimisation continue.',
          deliverables: ['Campagnes Meta', 'Ciblage Audience', 'Optimisation'],
          detailsOverview:
            'Campagnes Facebook et Instagram structurées incluant la mise en place technique, la segmentation d’audience, les tests créatifs A/B et l’optimisation budgétaire.',
          technologies: ['Meta Ads Manager', 'Placements Instagram', 'Tests Créatifs A/B', 'Suivi Pixel'],
          idealFor: ['Boutiques E-Commerce', 'Acquisition de leads', 'Offres de services'],
        },
        {
          id: 'ecommerce',
          index: '05',
          title: 'E-Commerce & Boutiques',
          description:
            'Développement de boutiques en ligne et expériences e-commerce fluides conçues pour la conversion.',
          deliverables: ['Boutiques en Ligne', 'Catalogue', 'Parcours Checkout'],
          detailsOverview:
            'Boutiques en ligne complètes axées sur une présentation soignée des produits, une navigation mobile intuitive et un parcours de commande fluide.',
          technologies: ['Architecture Boutique', 'Structure Catalogue', 'Checkout Mobile', 'Parcours Commande'],
          idealFor: ['Marques retail', 'Vente directe en ligne', 'Commerces physiques'],
        },
        {
          id: 'mobile',
          index: '06',
          title: 'Applications Mobiles',
          description:
            'Design et développement d’applications mobiles modernes axés sur l’ergonomie et la fluidité.',
          deliverables: ['UI/UX Mobile', 'Multi-Plateforme', 'Prototypes'],
          detailsOverview:
            'Interfaces mobiles ergonomiques et applications multi-plateformes pensées pour la navigation à une main, une lisibilité nette et une architecture évolutive.',
          technologies: ['Systèmes UI/UX', 'Prototypes Interactifs', 'Multi-Plateforme', 'Design Tokens'],
          idealFor: ['Startups mobiles', 'Applications compagnon', 'Services & réservation'],
        },
        {
          id: 'digital-products',
          index: '07',
          title: 'Produits Digitaux',
          description:
            'Ressources numériques, modèles, supports éducatifs et solutions téléchargeables prêtes à l’emploi.',
          deliverables: ['Templates', 'Guides Digitaux', 'Kits Téléchargeables'],
          detailsOverview:
            'Conception et structuration de modèles téléchargeables, guides pédagogiques et kits numériques prêts à être distribués facilement en ligne.',
          technologies: ['Systèmes Templates', 'Design Éditorial', 'Packaging Digital', 'Kits Ressources'],
          idealFor: ['Créateurs & Formateurs', 'Consultants', 'Communautés en ligne'],
        },
      ],
    },
    whyChoose: {
      kicker: 'Pourquoi choisir TAWARLI',
      title: 'La rigueur derrière chaque pixel et chaque ligne de code.',
      subtitle:
        'Nous abordons chaque projet avec méthode, transparence et une attention constante portée à la qualité.',
      items: [
        {
          index: '01',
          title: 'Esprit Créatif',
          description: 'Une direction visuelle originale conçue spécifiquement pour votre marque, loin des modèles génériques.',
        },
        {
          index: '02',
          title: 'Approche Stratégique',
          description: 'Chaque site, création et campagne s’aligne dès le départ sur des objectifs business concrets.',
        },
        {
          index: '03',
          title: 'Technologie Moderne',
          description: 'Architecture React, TypeScript et standards web actuels pour un rendu rapide sur tous les écrans.',
        },
        {
          index: '04',
          title: 'Solutions Orientées Client',
          description: 'Collaboration directe, étapes claires et expériences pensées pour vos utilisateurs réels.',
        },
        {
          index: '05',
          title: 'Qualité et Professionnalisme',
          description: 'Typographie maîtrisée, interfaces responsives, contraste accessible et code maintenable.',
        },
        {
          index: '06',
          title: 'Innovation Continue',
          description: 'Veille constante sur les outils design, le marketing digital et les nouvelles solutions numériques.',
        },
      ],
    },
    portfolio: {
      kicker: 'Nos Projets',
      title: 'Vitrine de démonstration.',
      subtitle:
        'Découvrez notre direction artistique et technique en sites web, marketing, design, e-commerce et applications.',
      demoNotice: 'Exemples de démonstration ci-dessous — les vrais projets peuvent être ajoutés dans src/data/projects.ts.',
      viewProject: 'Détails du projet',
      livePreview: 'Voir en ligne',
      demoTag: 'Démo',
      emptyCategory: 'Aucun projet dans cette catégorie pour le moment.',
      categories: [
        { id: 'all', label: 'Tous' },
        { id: 'websites', label: 'Sites Web' },
        { id: 'marketing', label: 'Marketing' },
        { id: 'design', label: 'Design' },
        { id: 'ecommerce', label: 'E-commerce' },
        { id: 'applications', label: 'Applications' },
      ],
      modal: {
        overviewTitle: 'Présentation du concept',
        deliverablesTitle: 'Périmètre inclus',
        technologiesTitle: 'Technologies & services',
        disclaimer: 'Ce projet est une démonstration clairement identifiée illustrant la direction design et technique de TAWARLI.',
        livePreview: 'Ouvrir le projet en ligne',
        requestSimilar: 'Créer un projet similaire',
        close: 'Fermer',
      },
    },
    process: {
      kicker: 'Notre Processus',
      title: 'De l’idée initiale au lancement.',
      subtitle: 'Une méthodologie claire en quatre étapes pour garder chaque projet structuré.',
      steps: [
        {
          index: '01',
          title: 'Découvrir',
          description: 'Comprendre votre idée, votre audience et vos objectifs prioritaires.',
        },
        {
          index: '02',
          title: 'Stratégiser',
          description: 'Planifier l’architecture digitale, la direction créative et la feuille de route.',
        },
        {
          index: '03',
          title: 'Créer',
          description: 'Concevoir les interfaces, produire les supports visuels et développer le projet.',
        },
        {
          index: '04',
          title: 'Lancer & Croître',
          description: 'Livrer la solution finale et accompagner sa croissance dans la durée.',
        },
      ],
    },
    founder: {
      kicker: 'Fondateur',
      position: 'FONDATEUR DE TAWARLI',
      headline: 'LA VISION DERRIÈRE TAWARLI.',
      description1:
        'Sohaib Gourayi est le fondateur de TAWARLI, animé par la passion de l’innovation digitale, de la technologie, de la créativité et de l’entrepreneuriat.',
      description2:
        'Sa vision est de bâtir une marque digitale qui aide les individus et les entreprises à transformer leurs idées en projets numériques réussis.',
      portraitPendingTitle: 'Emplacement Portrait Original',
      portraitPendingBody:
        'Seule l’image de marque du studio TAWARLI a été jointe lors de cette session. Importez votre photo originale pour l’afficher ici sans aucune modification IA.',
      uploadPhoto: 'Importer le portrait original',
      replacePhoto: 'Remplacer',
      removePhoto: 'Retirer',
      uploadHint: 'Stocké localement dans votre navigateur · Aucune retouche',
      connectCta: 'Engager la discussion',
      academic: {
        kicker: 'Formation Académique',
        title: 'Parcours Universitaire.',
        subtitle: 'Des bases académiques en comptabilité, finance, audit et entrepreneuriat startup.',
      },
      certifications: {
        kicker: 'Certifications Professionnelles',
        title: 'Formations professionnelles vérifiées.',
        subtitle: 'Apprentissage continu en marketing digital et technologie au service de TAWARLI.',
        holderLabel: 'Titulaire',
        dateLabel: 'Obtenue le',
        organizationLabel: 'Organisme',
        viewCertificate: 'Voir le certificat',
        imagePendingTitle: 'Emplacement du certificat original',
        imagePendingBody:
          'Aucun fichier image de certificat n’a été joint à ce message. Importez le certificat original HP LIFE – HP Foundation pour l’afficher en plein écran sans aucune modification.',
        uploadImage: 'Importer le certificat original',
        replaceImage: 'Remplacer l’image',
        removeImage: 'Retirer',
        uploadHint: 'Stocké localement dans votre navigateur · Image d’origine intacte',
        close: 'Fermer',
      },
      experience: {
        kicker: 'Expérience Entrepreneuriale',
        title: 'Initiatives Fondées.',
        subtitle: 'Des projets indépendants unissant réflexion stratégique, rigueur d’audit et exécution digitale.',
      },
    },
    contact: {
      kicker: 'Contact',
      title: 'CONSTRUISONS QUELQUE CHOSE D’EXCEPTIONNEL.',
      subtitle: 'Vous avez une idée ou un projet ? Transformons votre vision en réalité.',
      directChannelsTitle: 'Canaux directs',
      emailLabel: 'E-mail',
      whatsappLabel: 'WhatsApp',
      locationLabel: 'Disponibilité',
      activationNotice:
        'Le formulaire de contact en ligne sera activé prochainement. Vous pouvez dès maintenant préparer votre brief ci-dessous et l’envoyer via WhatsApp ou e-mail.',
      chatOnWhatsApp: 'Écrire sur WhatsApp',
      form: {
        fullName: 'Nom complet',
        fullNamePlaceholder: 'Votre nom complet',
        email: 'Adresse e-mail',
        emailPlaceholder: 'nom@exemple.com',
        phone: 'Numéro de téléphone',
        phonePlaceholder: 'Votre numéro de téléphone',
        service: 'Service souhaité',
        servicePlaceholder: 'Sélectionnez un service',
        description: 'Description du projet',
        descriptionPlaceholder: 'Parlez-nous de votre idée, de vos objectifs et de vos délais...',
        submit: 'Préparer la demande',
      },
      validation: {
        nameRequired: 'Veuillez saisir votre nom complet.',
        emailRequired: 'Veuillez saisir votre adresse e-mail.',
        emailInvalid: 'Veuillez saisir une adresse e-mail valide.',
        phoneInvalid: 'Veuillez saisir un numéro de téléphone valide.',
        serviceRequired: 'Veuillez sélectionner un service.',
        messageRequired: 'Veuillez décrire votre projet (au moins 15 caractères).',
      },
      success: {
        title: 'Demande prête à envoyer',
        body: 'Le formulaire en ligne sera activé prochainement. Vos informations sont prêtes — cliquez sur WhatsApp ou E-mail ci-dessous pour les transmettre directement.',
        sendEmail: 'Envoyer par e-mail',
        sendWhatsApp: 'Envoyer sur WhatsApp',
        newInquiry: 'Nouvelle demande',
      },
    },
    footer: {
      navigation: 'Navigation',
      services: 'Services',
      connect: 'Réseaux',
      rights: 'Tous droits réservés.',
    },
  },
  ar: {
    nav: {
      home: 'الرئيسية',
      about: 'من نحن',
      services: 'خدماتنا',
      projects: 'المشاريع',
      founder: 'المؤسس',
      contact: 'تواصل معنا',
      startProject: 'ابدأ مشروعك',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
    },
    hero: {
      kicker: 'وكالة رقمية · نبني. ننمّي. نبتكر.',
      headlineLine1: 'فكرتك.',
      headlineLine2: 'كودنا.',
      subheadline: 'نبني مستقبلك الرقمي.',
      description:
        'نحوّل الأفكار إلى تجارب رقمية مؤثرة من خلال التكنولوجيا والإبداع والتسويق الاستراتيجي.',
      ctaServices: 'استكشف خدماتنا',
      ctaStart: 'ابدأ مشروعك الآن',
      studioCaption: 'هوية استوديو TAWARLI · المرجع البصري الرسمي',
      scrollHint: 'مرر للاستكشاف',
    },
    about: {
      kicker: 'عن TAWARLI',
      titleLine1: 'أكثر من مجرد وكالة.',
      titleLine2: 'نحن شريكك الرقمي.',
      description1:
        'TAWARLI علامة للحلول الرقمية مكرّسة لمساعدة الأفراد ورواد الأعمال والشركات على البناء والنمو والابتكار في العالم الرقمي.',
      description2:
        'نجمع بين التكنولوجيا والإبداع والتفكير الاستراتيجي لتحويل الأفكار إلى تجارب رقمية ذات قيمة حقيقية.',
      pillars: [
        {
          word: 'نبني',
          note: 'مواقع إلكترونية ومتاجر وتطبيقات مخصصة بهندسة حديثة وأداء موثوق.',
        },
        {
          word: 'ننمّي',
          note: 'استراتيجيات تسويق رقمي وإعلانات ميتا مدروسة لتعزيز الحضور والنتائج.',
        },
        {
          word: 'نبتكر',
          note: 'هويات بصرية مميزة ومنتجات رقمية قابلة للتوسع على المدى الطويل.',
        },
      ],
    },
    services: {
      kicker: 'خدماتنا',
      title: 'سبع تخصصات، شريك رقمي واحد.',
      subtitle:
        'من التخطيط الأولي إلى الإطلاق وتحسين الحملات الإعلانية، تعمل كل خدمة بتناغم كامل.',
      discoverAction: 'اكتشف الخدمة',
      inquireAction: 'اطلب هذه الخدمة',
      modal: {
        overviewTitle: 'نظرة عامة على الخدمة',
        deliverablesTitle: 'ما تتضمنه الخدمة',
        technologiesTitle: 'الأدوات ومحاور العمل',
        idealForTitle: 'مناسبة لـ',
        startAction: 'ابدأ مشروعك',
        close: 'إغلاق',
      },
      items: [
        {
          id: 'web',
          index: '01',
          title: 'تطوير المواقع الإلكترونية',
          description:
            'مواقع احترافية وصفحات هبوط ومواقع شركات وحلول ويب مخصصة تتميز بالسرعة والوضوح.',
          deliverables: ['مواقع مخصصة', 'صفحات هبوط', 'منصات أعمال'],
          detailsOverview:
            'نصمم ونطور مواقع متجاوبة مبنية بكود نظيف وقابل للتطوير، مع تركيز كامل على سرعة التحميل ووضوح الهوية وتجربة المستخدم عبر جميع الشاشات.',
          technologies: ['React', 'TypeScript', 'Tailwind CSS', 'تحسين محركات البحث'],
          idealFor: ['الشركات الناشئة', 'شركات الخدمات', 'العلامات الشخصية', 'المنصات المخصصة'],
        },
        {
          id: 'marketing',
          index: '02',
          title: 'التسويق الرقمي',
          description:
            'استراتيجيات رقمية وتعزيز الحضور الإلكتروني ونمو العلامة التجارية وفق خطة مدروسة.',
          deliverables: ['استراتيجية رقمية', 'نمو العلامة', 'توجيه المحتوى'],
          detailsOverview:
            'من تحديد التموضع ودراسة الجمهور إلى تخطيط القنوات والمحتوى، نبني أنظمة تسويقية واضحة تساعد علامتك على النمو بثبات.',
          technologies: ['استراتيجية القنوات', 'تخطيط المحتوى', 'مسارات التحويل', 'التحليلات'],
          idealFor: ['العلامات النامية', 'الأعمال المحلية والرقمية', 'إطلاق المنتجات'],
        },
        {
          id: 'design',
          index: '03',
          title: 'التصميم الجرافيكي',
          description:
            'هوية بصرية كاملة وتصاميم إعلانية ومحتوى إبداعي يعكس احترافية علامتك التجارية.',
          deliverables: ['هوية بصرية', 'تصاميم إعلانات', 'محتوى رقمي'],
          detailsOverview:
            'نصمم هويات بصرية متماسكة وأنظمة خطوط وتصاميم إعلانية ومنشورات اجتماعية تمنح علامتك حضوراً مميزاً على كل منصة.',
          technologies: ['أنظمة الشعارات', 'أدلة الهوية', 'التصاميم الإعلانية', 'الطباعة الرقمية'],
          idealFor: ['المشاريع الجديدة', 'تطوير الهوية', 'الحملات الإبداعية'],
        },
        {
          id: 'media-buying',
          index: '04',
          title: 'شراء الوسائط وإعلانات ميتا',
          description:
            'إعلانات فيسبوك وإنستغرام وإدارة الحملات واستهداف الجمهور وتحسين الأداء بدقة.',
          deliverables: ['حملات ميتا', 'استهداف دقيق', 'تحسين الأداء'],
          detailsOverview:
            'إدارة منظمة لحملات فيسبوك وإنستغرام تشمل إعداد الحسابات واستهداف الشرائح واختبار التصاميم الإعلانية وتحسين الميزانية باستمرار.',
          technologies: ['Meta Ads Manager', 'إعلانات إنستغرام', 'اختبارات A/B', 'إعداد التتبع'],
          idealFor: ['المتاجر الإلكترونية', 'جمع العملاء المحتملين', 'عروض الخدمات'],
        },
        {
          id: 'ecommerce',
          index: '05',
          title: 'التجارة الإلكترونية والمتاجر',
          description:
            'تطوير المتاجر الإلكترونية وحلول البيع عبر الإنترنت بتجربة شراء سلسة ومقنعة.',
          deliverables: ['متاجر إلكترونية', 'تنظيم المنتجات', 'تحسين السلة'],
          detailsOverview:
            'متاجر إلكترونية متكاملة تركز على عرض المنتجات باحترافية وتنظيم الكتالوج وتجربة تصفح وشراء سلسة على الهواتف الذكية.',
          technologies: ['هيكلة المتجر', 'تنظيم الكتالوج', 'تجربة شراء للجوال', 'إدارة الطلبات'],
          idealFor: ['علامات التجزئة', 'البيع المباشر', 'تحويل المتاجر التقليدية'],
        },
        {
          id: 'mobile',
          index: '06',
          title: 'تطبيقات الهواتف الذكية',
          description:
            'تصميم وتطوير تطبيقات جوال عصرية تركز على سهولة الاستخدام وجودة الأداء.',
          deliverables: ['واجهات تطبيقات', 'متعدد المنصات', 'نماذج تفاعلية'],
          detailsOverview:
            'تصميم واجهات وتطوير تطبيقات متوافقة مع مختلف المنصات، مع سهولة التنقل بيد واحدة ووضوح بصري عالٍ وبنية قابلة للتوسع.',
          technologies: ['أنظمة UI/UX', 'نماذج تفاعلية', 'متعدد المنصات', 'Design Tokens'],
          idealFor: ['الشركات التقنية', 'التطبيقات الخدمية', 'منصات الحجز'],
        },
        {
          id: 'digital-products',
          index: '07',
          title: 'المنتجات الرقمية',
          description:
            'موارد رقمية وقوالب ومنتجات تعليمية وحلول قابلة للتحميل مصممة باحترافية.',
          deliverables: ['قوالب جاهزة', 'أدلة رقمية', 'موارد قابلة للتحميل'],
          detailsOverview:
            'تصميم وتنظيم قوالب رقمية وأدلة تعليمية وحزم موارد جاهزة للتوزيع الإلكتروني السلس وتقديم قيمة عملية للجمهور.',
          technologies: ['أنظمة القوالب', 'التصميم التحريري', 'تغليف رقمي', 'حزم الموارد'],
          idealFor: ['صنّاع المحتوى والمدربين', 'المستشارين', 'المجتمعات الرقمية'],
        },
      ],
    },
    whyChoose: {
      kicker: 'لماذا تختار TAWARLI',
      title: 'تفكير دقيق خلف كل تصميم وكل سطر برمجي.',
      subtitle:
        'نتعامل مع كل مشروع بمنهجية واضحة وتواصل مباشر واهتمام بالتفاصيل التي تصنع علامة رقمية متينة.',
      items: [
        {
          index: '01',
          title: 'التفكير الإبداعي',
          description: 'توجه بصري مميز وحلول مصممة خصيصاً لهويتك بعيداً عن القوالب المكررة.',
        },
        {
          index: '02',
          title: 'النهج الاستراتيجي',
          description: 'كل موقع وتصميم وحملة إعلانية يخدم أهدافاً تجارية واضحة منذ اليوم الأول.',
        },
        {
          index: '03',
          title: 'التقنيات الحديثة',
          description: 'استخدام معايير React وTypeScript الحديثة لضمان سرعة وتوافق تام على جميع الأجهزة.',
        },
        {
          index: '04',
          title: 'حلول تركز على العميل',
          description: 'تعاون مباشر ومراحل عمل واضحة وتجارب رقمية مبنية على سلوك المستخدم الفعلي.',
        },
        {
          index: '05',
          title: 'الجودة والاحترافية',
          description: 'تناسق بصري وخطوط واضحة وتصاميم متجاوبة ومعايير برمجية عالية.',
        },
        {
          index: '06',
          title: 'الابتكار المستمر',
          description: 'مواكبة أحدث أساليب التصميم والتسويق الرقمي والمنتجات التقنية لإبقاء علامتك في المقدمة.',
        },
      ],
    },
    portfolio: {
      kicker: 'أعمالنا',
      title: 'معرض المشاريع التوضيحية.',
      subtitle:
        'استعرض توجهنا البصري والتقني في المواقع والتسويق والتصميم والتجارة الإلكترونية والتطبيقات.',
      demoNotice: 'النماذج المعروضة أدناه تجريبية فقط — يمكن إضافة المشاريع الفعلية مباشرة في src/data/projects.ts.',
      viewProject: 'تفاصيل المشروع',
      livePreview: 'رابط المشروع',
      demoTag: 'نموذج تجريبي',
      emptyCategory: 'لا توجد مشاريع في هذا التصنيف حالياً.',
      categories: [
        { id: 'all', label: 'الكل' },
        { id: 'websites', label: 'المواقع' },
        { id: 'marketing', label: 'التسويق' },
        { id: 'design', label: 'التصميم' },
        { id: 'ecommerce', label: 'التجارة الإلكترونية' },
        { id: 'applications', label: 'التطبيقات' },
      ],
      modal: {
        overviewTitle: 'نظرة عامة على النموذج',
        deliverablesTitle: 'نطاق العمل',
        technologiesTitle: 'التقنيات والخدمات المستخدمة',
        disclaimer: 'هذا المشروع نموذج تجريبي واضح يعرض أسلوب التصميم والهندسة في TAWARLI.',
        livePreview: 'زيارة المشروع المباشر',
        requestSimilar: 'اطلب مشروعاً مشابهاً',
        close: 'إغلاق',
      },
    },
    process: {
      kicker: 'آلية العمل',
      title: 'من الفكرة الأولى إلى الإطلاق والنمو.',
      subtitle: 'مسار عمل واضح من أربع خطوات يضمن الشفافية والتركيز في كل مرحلة.',
      steps: [
        {
          index: '01',
          title: 'الاستكشاف',
          description: 'فهم فكرة العميل والجمهور المستهدف والأهداف الأساسية.',
        },
        {
          index: '02',
          title: 'التخطيط',
          description: 'رسم البنية الرقمية المناسبة والتوجه الإبداعي وخارطة التنفيذ.',
        },
        {
          index: '03',
          title: 'التنفيذ',
          description: 'تصميم الواجهات وإنتاج الهوية الإعلانية وتطوير المشروع.',
        },
        {
          index: '04',
          title: 'الإطلاق والنمو',
          description: 'تسليم الحل النهائي ودعم نموه الرقمي بشكل مستمر.',
        },
      ],
    },
    founder: {
      kicker: 'المؤسس',
      position: 'مؤسس TAWARLI',
      headline: 'الرؤية خلف TAWARLI.',
      description1:
        'صهيب قورايي هو مؤسس TAWARLI، يقوده شغف الابتكار الرقمي والتكنولوجيا والإبداع وريادة الأعمال.',
      description2:
        'تتمثل رؤيته في بناء علامة رقمية تساعد الأفراد والشركات على تحويل أفكارهم إلى مشاريع رقمية ناجحة.',
      portraitPendingTitle: 'إطار الصورة الشخصية الأصلية للمؤسس',
      portraitPendingBody:
        'تم إرفاق صورة الهوية البصرية للاستوديو فقط في هذه الجلسة. يمكنك رفع صورتك الشخصية الأصلية هنا لتُعرض بشكل أصيل دون أي تعديل أو توليد بالذكاء الاصطناعي.',
      uploadPhoto: 'رفع الصورة الأصلية',
      replacePhoto: 'تغيير الصورة',
      removePhoto: 'إزالة',
      uploadHint: 'تُحفظ محلياً في متصفحك فقط · دون أي تعديل',
      connectCta: 'ابدأ المحادثة',
      academic: {
        kicker: 'المؤهلات الأكاديمية',
        title: 'المسار الجامعي.',
        subtitle: 'أسس أكاديمية في المحاسبة والمالية والتدقيق وريادة الأعمال والمؤسسات الناشئة.',
      },
      certifications: {
        kicker: 'الشهادات المهنية',
        title: 'شهادات تدريبية احترافية معتمدة.',
        subtitle: 'تطوير مستمر في التسويق الرقمي والتكنولوجيا لدعم رؤية TAWARLI.',
        holderLabel: 'صاحب الشهادة',
        dateLabel: 'تاريخ الإتمام',
        organizationLabel: 'الجهة المانحة',
        viewCertificate: 'عرض الشهادة',
        imagePendingTitle: 'إطار صورة الشهادة الأصلية',
        imagePendingBody:
          'لم يتم إرفاق صورة الشهادة مع هذه الرسالة. يمكنك رفع صورة شهادة HP LIFE – HP Foundation الأصلية هنا لعرضها بالحجم الكامل دون أي تعديل.',
        uploadImage: 'رفع صورة الشهادة الأصلية',
        replaceImage: 'تغيير الصورة',
        removeImage: 'إزالة',
        uploadHint: 'تُحفظ محلياً في متصفحك فقط · دون أي تعديل على الشهادة',
        close: 'إغلاق',
      },
      experience: {
        kicker: 'الخبرة الريادية',
        title: 'المبادرات والمشاريع المؤسَّسة.',
        subtitle: 'مشاريع مستقلة تجمع بين التفكير الاستراتيجي ودقة التدقيق والتنفيذ الرقمي.',
      },
    },
    contact: {
      kicker: 'تواصل معنا',
      title: 'لنبني معاً مشروعاً استثنائياً.',
      subtitle: 'هل لديك فكرة أو مشروع؟ دعنا نحوّل رؤيتك إلى واقع رقمي.',
      directChannelsTitle: 'قنوات التواصل المباشر',
      emailLabel: 'البريد الإلكتروني',
      whatsappLabel: 'واتساب',
      locationLabel: 'التوفر',
      activationNotice:
        'سيتم تفعيل نموذج التواصل المباشر عبر الموقع قريباً. يمكنك الآن تجهيز تفاصيل مشروعك أدناه وإرسالها مباشرة عبر واتساب أو البريد الإلكتروني.',
      chatOnWhatsApp: 'تواصل عبر واتساب',
      form: {
        fullName: 'الاسم الكامل',
        fullNamePlaceholder: 'اكتب اسمك الكامل',
        email: 'البريد الإلكتروني',
        emailPlaceholder: 'name@example.com',
        phone: 'رقم الهاتف',
        phonePlaceholder: 'رقم هاتفك',
        service: 'الخدمة المطلوبة',
        servicePlaceholder: 'اختر الخدمة المناسبة',
        description: 'وصف المشروع',
        descriptionPlaceholder: 'حدثنا عن فكرتك وأهدافك والجدول الزمني المتوقع...',
        submit: 'تجهيز طلب المشروع',
      },
      validation: {
        nameRequired: 'يرجى إدخال الاسم الكامل.',
        emailRequired: 'يرجى إدخال البريد الإلكتروني.',
        emailInvalid: 'يرجى إدخال بريد إلكتروني صحيح.',
        phoneInvalid: 'يرجى إدخال رقم هاتف صحيح.',
        serviceRequired: 'يرجى اختيار الخدمة المطلوبة.',
        messageRequired: 'يرجى وصف مشروعك (15 حرفاً على الأقل).',
      },
      success: {
        title: 'طلبك جاهز للإرسال',
        body: 'سيتم تفعيل النموذج المباشر قريباً. تفاصيل مشروعك جاهزة الآن — اضغط على واتساب أو البريد الإلكتروني أدناه لإرسالها مباشرة.',
        sendEmail: 'إرسال عبر البريد',
        sendWhatsApp: 'إرسال عبر واتساب',
        newInquiry: 'تقديم طلب جديد',
      },
    },
    footer: {
      navigation: 'التنقل',
      services: 'الخدمات',
      connect: 'تواصل',
      rights: 'جميع الحقوق محفوظة.',
    },
  },
};
