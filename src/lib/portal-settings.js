export const SETTING_KEYS = [
  "academic_session",
  "active_semester",
  "registration_open",
  "application_fee",
  "bank_details",
];

export const DEFAULT_SETTINGS = {
  academic_session: "2025/2026",
  active_semester: "First",
  registration_open: "true",
  application_fee: "5000",
  bank_details:
    "Bank Name: Kingdom International Bible University\nAccount Name: KIBU\nAccount Number: 0123456789\nUse your Matric Number as the transfer narration.",
};

export async function readSettings(b) {
  const page = await b.entities.SiteContent.filter({ key: { $in: SETTING_KEYS } }, { limit: 20 });
  const settings = { ...DEFAULT_SETTINGS };
  for (const row of page.items) settings[row.key] = row.value;
  return settings;
}

export async function feeStatusFor(b, student) {
  const page = await b.entities.Payment.filter(
    { student_email: student.email, type: "school_fees", status: "paid", program: student.program },
    { limit: 5 }
  );
  return page.items.length ? "paid" : "unpaid";
}