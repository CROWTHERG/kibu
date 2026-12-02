// Fixed academic structure: program-based only (no 100L–400L levels).
export const PROGRAM_TIERS = [
  {
    key: "certificate",
    label: "Certificate Program",
    tuition: 40000,
    duration: "10 Months",
    requirement: "Primary or Secondary School Certificate",
    audience: "New believers and ministry workers",
  },
  {
    key: "diploma",
    label: "Diploma Program",
    tuition: 60000,
    duration: "11 Months",
    requirement: "Secondary School Certificate",
    audience: "Church leaders and ministers",
  },
  {
    key: "bachelor",
    label: "Bachelor's Degree",
    tuition: 100000,
    duration: "1 Year",
    requirement: "Diploma or equivalent",
    audience: "Students preparing for ministry and leadership",
  },
  {
    key: "master",
    label: "Master's Degree",
    tuition: 200000,
    duration: "1 Year",
    requirement: "Bachelor's Degree",
    audience: "Graduates and ministry professionals",
  },
  {
    key: "doctorate",
    label: "Doctorate Degree",
    tuition: 350000,
    duration: "1 Year",
    requirement: "Master's Degree",
    audience: "Senior ministry leaders and researchers",
  },
];

export function tierKeyOf(name = "") {
  const n = String(name).toLowerCase();
  if (n.includes("doctor")) return "doctorate";
  if (n.includes("master")) return "master";
  if (n.includes("bachelor")) return "bachelor";
  if (n.includes("diploma")) return "diploma";
  if (n.includes("cert")) return "certificate";
  return null;
}

export function tierOf(name) {
  const key = tierKeyOf(name);
  return PROGRAM_TIERS.find((t) => t.key === key) || null;
}

export function tuitionFor(name) {
  return tierOf(name)?.tuition ?? 0;
}

export function nextTierOf(name) {
  const index = PROGRAM_TIERS.findIndex((t) => t.key === tierKeyOf(name));
  return index >= 0 && index < PROGRAM_TIERS.length - 1 ? PROGRAM_TIERS[index + 1] : null;
}

export function formatNaira(amount) {
  return "₦" + Number(amount || 0).toLocaleString("en-NG");
}