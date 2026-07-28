export const SITE = {
  name: "Care Business Group",
  shortName: "Care Business",
  tagline: "Person-centred home care delivered with dignity, respect and dependable support.",
  phone: "+44 (0) 20 7123 4567",
  phoneAlt: "+44 (0) 20 7123 4568",
  phoneDisplay: "+44 (0) 20 7123 4567 / +44 (0) 20 7123 4568",
  email: "info@carebusiness.com",
  emailAdmin: "admin@carebusiness.com",
  emailCare: "care@carebusiness.com",
  address: "123 Care Avenue, Medical District, London, W1 1AA",
  companyNumber: "12345678",
  officeHours: "Mon–Fri: 08:00am–6:00pm, Sat: 10:00am–4:00pm",
  incorporated: "30 March 2026",
  socials: {
    facebook: "https://www.facebook.com/carebusinesscare",
    linkedin: "https://www.linkedin.com/company/care-business-group",
    instagram: "https://www.instagram.com/carebusinesscare",
  },
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "About Us", href: "/about" },
  { label: "Why Choose Us", href: "/why-us" },
  { label: "Reviews", href: "/reviews" },
  { label: "Blog", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
] as const;

export const SERVICES = [
  {
    slug: "domiciliary-care",
    title: "Domiciliary Care",
    shortDesc: "Personalised care delivered in the comfort of your own home.",
    icon: "Home",
    image: "/images/services/domiciliary-care.jpg",
    description:
      "Our domiciliary care service provides daily support tailored to individual needs — from personal care and medication management to meal preparation and companionship. We help you maintain independence while receiving the care you deserve.",
    features: [
      "Personal care & hygiene assistance",
      "Medication prompting & administration",
      "Meal preparation & nutrition support",
      "Light housekeeping & laundry",
      "Companionship & social engagement",
      "Shopping & errands",
    ],
  },
  {
    slug: "live-in-care",
    title: "Live-In Care",
    shortDesc: "24/7 dedicated carer living in your home for round-the-clock support.",
    icon: "Clock",
    image: "/images/services/live-in-care.jpg",
    description:
      "For those who need continuous support, our live-in care service places a dedicated, fully trained carer in your home. This provides 24-hour peace of mind while allowing you to stay in familiar surroundings.",
    features: [
      "24/7 dedicated care professional",
      "Continuity of care with familiar faces",
      "Full personal care & daily living support",
      "Night-time reassurance & assistance",
      "Alternative to residential care homes",
      "Couples can stay together at home",
    ],
  },
  {
    slug: "dementia-care",
    title: "Dementia & Alzheimer's Care",
    shortDesc: "Specialist, compassionate care for those living with memory conditions.",
    icon: "Brain",
    image: "/images/services/dementia-care.jpg",
    description:
      "Our dementia care specialists are trained in person-centred approaches to support individuals living with Alzheimer's and other forms of dementia. We focus on preserving dignity, routine, and quality of life.",
    features: [
      "Dementia-trained care professionals",
      "Person-centred care planning",
      "Memory stimulation activities",
      "Safe, familiar environment maintenance",
      "Family support & guidance",
      "Behaviour management strategies",
    ],
  },
  {
    slug: "complex-care",
    title: "Complex & Specialist Care",
    shortDesc: "Clinical nursing support for complex health conditions at home.",
    icon: "Stethoscope",
    image: "/images/services/complex-care.jpg",
    description:
      "We provide specialist nursing care for individuals with complex medical needs — including PEG feeding, catheter care, tracheostomy management, and palliative support. Our clinical team works alongside GPs and district nurses.",
    features: [
      "PEG feeding & stoma care",
      "Catheter & continence management",
      "Tracheostomy care",
      "Ventilator support",
      "Palliative & end-of-life care",
      "Spinal cord injury support",
    ],
  },
  {
    slug: "respite-care",
    title: "Respite Care",
    shortDesc: "Short-term relief for family carers, so you can take a well-earned break.",
    icon: "Heart",
    image: "/images/services/respite-care.jpg",
    description:
      "Our respite care service gives family carers a break — whether for a few hours, days, or weeks. We step in with fully trained professionals so you can recharge, knowing your loved one is in safe hands.",
    features: [
      "Flexible hours — from a few hours to weeks",
      "Emergency respite available",
      "Seamless transition with care handover",
      "Same high standard as ongoing care",
      "Holiday cover for family carers",
      "Post-hospital discharge support",
    ],
  },
  {
    slug: "supported-living",
    title: "Supported Living",
    shortDesc: "Empowering individuals with learning disabilities to live independently.",
    icon: "Users",
    image: "/images/services/supported-living.jpg",
    description:
      "We support adults with learning disabilities, autism, and mental health conditions to live as independently as possible in their own homes or shared accommodation. Our goal is empowerment, choice, and community inclusion.",
    features: [
      "Person-centred support plans",
      "Daily living skills development",
      "Community access & social inclusion",
      "Tenancy & budgeting support",
      "Positive behaviour support (PBS)",
      "Employment & volunteering assistance",
    ],
  },
  {
    slug: "friendly-companionship",
    title: "Friendly Companionship",
    shortDesc: "Regular friendly visits to foster social connection, reduce isolation, and support hobbies.",
    icon: "HeartHandshake",
    image: "/images/services/friendly-companionship.jpg",
    description:
      "Our friendly companionship service is designed to provide meaningful social interaction, emotional support, and practical assistance with hobbies or daily routines. We aim to reduce loneliness and foster genuine connections.",
    features: [
      "Regular visits & chats",
      "Support with hobbies & interests",
      "Accompaniment to appointments & outings",
      "Shared meals & cooking together",
      "Light household tasks",
      "Respite for family members",
    ],
  },
] as const;
