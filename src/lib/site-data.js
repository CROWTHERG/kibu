import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/site-config";

const asset = (path) => `/assets/${path.split("/").map(encodeURIComponent).join("/")}`;

const programs = [
  {
    id: "certificate",
    slug: "certificate",
    title: "Certificate Programs",
    emoji: "📜",
    summary: "Short-term programs designed for foundational training in ministry.",
    audience: "New believers and ministry workers",
    duration: "10 Months",
    tuition: "₦30,000 – ₦40,000",
    requirements: "Primary or secondary school certificate",
  },
  {
    id: "diploma",
    slug: "diploma",
    title: "Diploma Programs",
    emoji: "🎓",
    summary: "Intermediate biblical and leadership studies for deeper ministry preparation.",
    audience: "Church leaders and ministers",
    duration: "11 Months",
    tuition: "₦45,000 – ₦60,000",
    requirements: "Secondary school certificate",
  },
  {
    id: "bachelor",
    slug: "bachelor",
    title: "Bachelor’s Degrees",
    emoji: "🎓",
    summary: "Comprehensive education in theology, Christian education, and leadership.",
    audience: "Students preparing for ministry and leadership",
    duration: "1 Year per level",
    tuition: "₦100,000 per level",
    requirements: "Diploma or equivalent",
  },
  {
    id: "masters",
    slug: "masters",
    title: "Master’s Degrees",
    emoji: "🎓",
    summary: "Advanced studies for scholars and ministry professionals.",
    audience: "Graduates and ministry professionals",
    duration: "1 Year",
    tuition: "₦150,000 – ₦200,000",
    requirements: "Bachelor’s Degree",
  },
  {
    id: "doctorate",
    slug: "doctorate",
    title: "Doctorate Degrees",
    emoji: "🎓",
    summary: "Equipping global leaders for transformative ministry and research.",
    audience: "Senior ministry leaders and researchers",
    duration: "1 Year",
    tuition: "₦250,000 – ₦350,000",
    requirements: "Master’s Degree",
  },
];

const staff = [
  {
    id: "vice-chancellor",
    group: "leadership",
    name: "Prof. Dr. Gbadeyan John Ibuoye",
    role: "Vice Chancellor",
    qualifications: "D. CI, MA in Theology, BSc",
    image_url: asset("vc (1).jpg"),
  },
  {
    id: "akintude-samuel-abiola",
    group: "staff",
    name: "Dr. Akintude Samuel Abiola",
    role: "Vice President on Administrative Affairs",
    image_url: asset("lecturers/lecturer (7).jpg"),
  },
  {
    id: "aderinto-isaac-emmanuel",
    group: "staff",
    name: "Dr. Aderinto Isaac Emmanuel",
    role: "Vice President on Academic Affairs",
    image_url: asset("lecturers/lecturer (8).jpg"),
  },
  {
    id: "gbadeyan-funmiola-abigail",
    group: "staff",
    name: "Dr. Gbadeyan Funmiola Abigail",
    role: "Vice President on Institutional and Development Affairs",
    image_url: asset("lecturers/lecturer (9).jpg"),
  },
  {
    id: "bello-taiwo-abiola",
    group: "staff",
    name: "Dr. Bello Taiwo Abiola",
    role: "Registrar",
    image_url: asset("lecturers/lecturer (2).jpg"),
  },
  {
    id: "olademeji-john-ademola",
    group: "staff",
    name: "Dr. Olademeji John Ademola",
    role: "Director of Works and Dean of Student Affairs",
    image_url: asset("lecturers/lecturer (3).jpg"),
  },
  {
    id: "olanipekun-iyanu-opeyemi",
    group: "staff",
    name: "Mrs. Olanipekun Iyanu Opeyemi",
    role: "Lecturer",
    qualifications: "MA, BA, NCE",
    image_url: asset("lecturers/lecturer (1).jpg"),
  },
  {
    id: "salami-omolara-abigail",
    group: "staff",
    name: "Miss Salami Omolara Abigail",
    role: "Lecturer",
    image_url: asset("lecturers/lecturer (4).jpg"),
  },
  {
    id: "gbadeyan-ademayokun-oluwayomi",
    group: "staff",
    name: "Miss Gbadeyan Ademayokun Oluwayomi",
    role: "Lecturer",
    image_url: asset("lecturers/lecturer (5).jpg"),
  },
  {
    id: "olanrewaju-roseline-adeola",
    group: "staff",
    name: "Mrs. Olanrewaju Roseline Adeola",
    role: "Lecturer",
    qualifications: "MA, BA, NCE",
    image_url: asset("lecturers/lecturer (6).jpg"),
  },
  {
    id: "ifeoluwa-modupe-aborisade",
    group: "staff",
    name: "Mrs. Ifeoluwa Modupe Aborisade",
    role: "Lecturer",
    image_url: asset("lecturers/IMG-20250710-WA0000.jpg"),
  },
];

const affiliations = [
  {
    id: "ucbeac",
    type: "affiliation",
    name: "UCBEAC",
    image_url: asset("affiliations/IMG-20250708-WA0012.jpg"),
  },
  {
    id: "swmi",
    type: "affiliation",
    name: "Spirit Word Ministries International",
    image_url: asset("affiliations/IMG-20250708-WA0013.jpg"),
  },
  {
    id: "niu",
    type: "affiliation",
    name: "NIU",
    image_url: asset("affiliations/IMG-20250708-WA0016.jpg"),
  },
  {
    id: "rbu",
    type: "affiliation",
    name: "RBU",
    image_url: asset("affiliations/IMG-20250708-WA0017.jpg"),
  },
  ...["IMG-20250708-WA0014.jpg", "IMG-20250708-WA0015.jpg", "IMG-20250708-WA0018.jpg", "IMG-20250708-WA0019.jpg"].map(
    (filename, index) => ({
      id: `certificate-${index + 1}`,
      type: "certificate",
      name: `Accreditation Certificate ${index + 1}`,
      image_url: asset(`certificates/${filename}`),
    }),
  ),
];

const content = {
  hero_image: asset("hero.jpg"),
  home_slides: JSON.stringify([
    asset("1000059739.jpg"),
    asset("1000059743.jpg"),
    asset("1000059744.jpg"),
    asset("1000059753.jpg"),
  ]),
  hero_heading: "Kingdom International Bible University",
  hero_subtitle: "Training Kingdom Ambassadors for Global Impact",
  affiliations_intro:
    "Kingdom International Bible University is affiliated with international Christian organizations and committed to quality Christian education.",
  about_preview:
    "Kingdom International Bible University (KIBU) is a private Christian e-learning and distance-learning institution. We offer Certificate, Diploma, Bachelor’s, Master’s, and Doctorate degrees in biblical studies, theology, Christian education, and leadership. Our flexible learning system enables students worldwide to study while balancing their personal and professional lives.",
  about_hero_title: "About Kingdom International Bible University",
  about_hero_subtitle: "Equipping Kingdom Ambassadors for Global Impact",
  about_overview:
    "Kingdom International Bible University (KIBU) is a private, Christian e-learning and distance-learning institution dedicated to equipping men and women for impactful ministry. We offer Certificate, Diploma, Bachelor’s, Master’s, and Doctorate degrees in biblical studies, theology, Christian education, and leadership. Our flexible learning system enables students worldwide to gain knowledge while balancing their personal and professional lives.",
  vision_text: "To become a world-class university recognized for academic, spiritual, and professional excellence.",
  mission_text:
    "To raise Kingdom ambassadors who will influence nations with integrity, wisdom, and the power of the Holy Spirit.",
  core_values:
    "God’s Word is our final authority\nPrayer-driven culture\nWalking in love\nExcellence in academics\nSpirit-led leadership",
  academics_hero_title: "Academic Excellence for Kingdom Impact",
  academics_hero_subtitle: "Programs designed to prepare students for ministry, leadership, and global influence.",
  academics_intro:
    "Kingdom International Bible University offers academic programs that equip students with biblical knowledge, ministry skills, and leadership development to impact their communities and nations.",
  admissions_hero_title: "Admissions",
  admissions_hero_subtitle: "Begin your Kingdom journey with us today.",
  admissions_welcome:
    "Kingdom International Bible University welcomes students from all walks of life. Whether you are called to ministry, leadership, or theological studies, KIBU offers flexible, Christ-centered education for your journey.",
  apply_hero_title: "Welcome to KIBU Student Portal",
  apply_hero_subtitle: "Start your academic journey or manage your student profile here.",
  apply_intro:
    "Whether you’re a prospective student or already admitted, choose an option below to continue.",
  admission_form_hero_title: "Student Application",
  admission_form_hero_subtitle: "Start your academic journey at Kingdom International Bible University.",
  application_fee: "₦5,000 – ₦20,000 depending on program",
  contact_hero_title: "Contact Us",
  contact_hero_subtitle: "We’d love to hear from you. Reach out today!",
  contact_phone: CONTACT_PHONE,
  contact_email: CONTACT_EMAIL,
  contact_address: "Kingdom International Bible University, 123 Ministry Road, Lagos, Nigeria",
  contact_hours: "Monday – Friday: 8:00 AM – 5:00 PM",
  footer_text: "Training Kingdom Ambassadors for global impact through Christian higher education.",
};

export const DEFAULT_SITE_DATA = { content, programs, staff, affiliations };
