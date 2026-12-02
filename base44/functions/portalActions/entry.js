import { createClientFromRequest } from "npm:@base44/sdk";
import { secrets } from "base44:runtime";
import { z } from "npm:zod";

const PAYSTACK_API = "https://api.paystack.co";

const StudentInput = z.object({
  surname: z.string().min(1).max(80),
  firstname: z.string().min(1).max(80),
  middlename: z.string().max(80).optional(),
  gender: z.enum(["Male", "Female"]),
  dob: z.string().max(20),
  phone: z.string().min(1).max(40),
  address: z.string().min(1).max(500),
  program: z.string().min(1).max(80),
  passport_uri: z.string().max(500).optional(),
  credential_uri: z.string().max(500).optional(),
});

const AdmissionInput = z.object({
  surname: z.string().min(1).max(80),
  firstname: z.string().min(1).max(80),
  middlename: z.string().max(80).optional(),
  gender: z.enum(["Male", "Female"]),
  dob: z.string().max(20),
  phone: z.string().min(1).max(40),
  address: z.string().min(1).max(500),
  program: z.string().min(1).max(80),
  passport_uri: z.string().min(1).max(500),
  qualification: z.string().min(1).max(120),
  referee: z.string().min(1).max(120),
  referee_phone: z.string().min(1).max(40),
  callback_url: z.string().url(),
});

const PortalAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("registerStudent"), payload: StudentInput }),
  z.object({ action: z.literal("submitAdmission"), payload: AdmissionInput }),
  z.object({
    action: z.literal("submitCourseRegistration"),
    payload: z.object({ course_ids: z.array(z.string()).min(1).max(30) }),
  }),
  z.object({
    action: z.literal("initializePayment"),
    payload: z.object({
      type: z.enum(["application_fee", "school_fees"]),
      callback_url: z.string().url(),
    }),
  }),
  z.object({
    action: z.literal("verifyPayment"),
    payload: z.object({ reference: z.string().min(3).max(100) }),
  }),
  z.object({
    action: z.literal("submitUpgrade"),
    payload: z.object({
      target_program: z.string().min(1).max(80),
      document_uri: z.string().max(500).optional(),
    }),
  }),
]);

const SETTING_KEYS = ["academic_session", "active_semester", "registration_open", "application_fee"];
const DEFAULT_SETTINGS = {
  academic_session: "2025/2026",
  active_semester: "First",
  registration_open: "true",
  application_fee: "5000",
};
const PROGRAM_TIERS = [
  { key: "certificate", label: "Certificate Program", tuition: 40000 },
  { key: "diploma", label: "Diploma Program", tuition: 60000 },
  { key: "bachelor", label: "Bachelor's Degree", tuition: 100000 },
  { key: "master", label: "Master's Degree", tuition: 200000 },
  { key: "doctorate", label: "Doctorate Degree", tuition: 350000 },
];

const json = (body, status = 200) => Response.json(body, { status });
const fail = (message, status = 400) => {
  throw Object.assign(new Error(message), { status });
};

async function readSettings(base44) {
  const page = await base44.entities.SiteContent.filter({ key: { $in: SETTING_KEYS } }, { limit: 20 });
  const settings = { ...DEFAULT_SETTINGS };
  for (const row of page.items) settings[row.key] = row.value;
  return settings;
}

async function studentFor(base44, email) {
  const page = await base44.entities.Student.filter({ email }, { limit: 1 });
  return page.items[0] ?? null;
}

function tierKeyOf(name = "") {
  const value = String(name).toLowerCase();
  if (value.includes("doctor")) return "doctorate";
  if (value.includes("master")) return "master";
  if (value.includes("bachelor")) return "bachelor";
  if (value.includes("diploma")) return "diploma";
  if (value.includes("cert")) return "certificate";
  return null;
}

function nextTierOf(name) {
  const currentIndex = PROGRAM_TIERS.findIndex((tier) => tier.key === tierKeyOf(name));
  return currentIndex >= 0 ? PROGRAM_TIERS[currentIndex + 1] ?? null : null;
}

function tuitionFor(name) {
  return PROGRAM_TIERS.find((tier) => tier.key === tierKeyOf(name))?.tuition ?? 0;
}

function getPaystackSecret() {
  const secret = secrets.get("PAYSTACK_SECRET_KEY");
  if (!secret) fail("Online payments are not configured. Please contact the school office.", 503);
  return secret;
}

async function paystackRequest(path, secret, options = {}) {
  const response = await fetch(`${PAYSTACK_API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }
  if (!response.ok || !result?.status) {
    console.error("Paystack API request failed", { path, status: response.status, result });
    fail("Paystack could not process the request. Please try again.", 502);
  }
  return result.data;
}

function amountInKobo(amount) {
  const value = Math.round(Number(amount) * 100);
  if (!Number.isSafeInteger(value) || value <= 0) fail("This payment amount is not configured correctly.");
  return value;
}

function validateCallbackUrl(value) {
  const url = new URL(value);
  const isLocalhost = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !(url.protocol === "http:" && isLocalhost)) {
    fail("Invalid payment callback URL.");
  }
  return url.toString();
}

async function initializePayment(base44, student, payload) {
  const settings = await readSettings(base44);
  const amount = payload.type === "school_fees"
    ? tuitionFor(student.program)
    : Number(settings.application_fee || 0);
  const program = payload.program || student.program;
  const amountKobo = amountInKobo(amount);
  const paidFilter = {
    student_email: student.email,
    type: payload.type,
    status: "paid",
  };
  if (payload.type === "school_fees") paidFilter.program = student.program;
  const paidPayments = await base44.entities.Payment.filter(paidFilter, { limit: 1 });
  if (paidPayments.items.length) fail("This fee has already been paid.", 409);

  const secret = getPaystackSecret();
  const pending = await base44.entities.Payment.filter(
    {
      student_email: student.email,
      type: payload.type,
      status: "pending",
      method: "online",
      ...(payload.application_id ? { application_id: payload.application_id } : {}),
    },
    { limit: 20 },
  );
  const existing = pending.items.find(
    (payment) => payment.authorization_url && Number(payment.amount) === amount,
  );
  if (existing) {
    return { authorization_url: existing.authorization_url, reference: existing.reference };
  }

  const reference = `KIBU-${crypto.randomUUID()}`;
  const transaction = await paystackRequest("/transaction/initialize", secret, {
    method: "POST",
    body: JSON.stringify({
      email: student.email,
      amount: amountKobo,
      currency: "NGN",
      reference,
      callback_url: validateCallbackUrl(payload.callback_url),
      metadata: {
        student_id: student.id,
        payment_type: payload.type,
        ...(payload.application_id ? { application_id: payload.application_id } : {}),
      },
    }),
  });
  if (!transaction?.authorization_url || transaction.reference !== reference) {
    console.error("Paystack returned an invalid initialization response", transaction);
    fail("Paystack could not initialize this payment. Please try again.", 502);
  }

  await base44.entities.Payment.create({
    student_id: student.id,
    ...(payload.application_id ? { application_id: payload.application_id } : {}),
    student_email: student.email,
    student_name: `${student.surname} ${student.firstname}`,
    type: payload.type,
    program,
    amount,
    reference,
    authorization_url: transaction.authorization_url,
    method: "online",
    status: "pending",
  });
  return { authorization_url: transaction.authorization_url, reference };
}

async function submitAdmission(base44, email, payload) {
  const { callback_url: callbackUrl, ...applicationData } = payload;
  const applicationPage = await base44.entities.Application.filter({ email }, { sort: "-created_date", limit: 50 });
  if (applicationPage.items.some((application) => application.payment_status === "paid")) {
    fail("An application fee has already been paid for this account.", 409);
  }

  let student = await studentFor(base44, email);
  if (!student) {
    const settings = await readSettings(base44);
    const total = await base44.entities.Student.count({});
    student = await base44.entities.Student.create({
      surname: payload.surname,
      firstname: payload.firstname,
      middlename: payload.middlename,
      gender: payload.gender,
      dob: payload.dob,
      email,
      phone: payload.phone,
      address: payload.address,
      program: payload.program,
      passport_uri: payload.passport_uri,
      matric_no: `KIBU/${new Date().getFullYear()}/${String(total + 1).padStart(4, "0")}`,
      status: "active",
      cgpa: 0,
      session: settings.academic_session,
    });
  }

  let application = applicationPage.items.find(
    (candidate) => candidate.payment_status === "pending" || candidate.payment_status === "failed",
  );
  const applicationFields = {
    ...applicationData,
    email,
    status: "submitted",
    payment_status: "pending",
  };
  application = application
    ? await base44.entities.Application.update(application.id, applicationFields)
    : await base44.entities.Application.create(applicationFields);

  const payment = await initializePayment(base44, student, {
    type: "application_fee",
    callback_url: callbackUrl,
    application_id: application.id,
    program: payload.program,
  });
  await base44.entities.Application.update(application.id, {
    payment_reference: payment.reference,
    payment_status: "pending",
  });
  return payment;
}

async function updateApplicationPayment(base44, payment, status) {
  if (!payment.application_id) return;
  await base44.entities.Application.update(payment.application_id, { payment_status: status });
}

async function verifyPayment(base44, email, reference) {
  const page = await base44.entities.Payment.filter({ student_email: email, reference }, { limit: 1 });
  const payment = page.items[0];
  if (!payment || payment.method !== "online") fail("No online payment found for this reference.", 404);
  if (payment.status === "paid") return { status: "paid", reference, type: payment.type };
  if (payment.status !== "pending") return { status: "failed", reference, type: payment.type };

  const secret = getPaystackSecret();
  const transaction = await paystackRequest(
    `/transaction/verify/${encodeURIComponent(reference)}`,
    secret,
  );
  if (transaction.reference !== reference) fail("Paystack returned a different transaction reference.", 409);

  if (transaction.status !== "success") {
    const failed = transaction.status === "failed" || transaction.status === "abandoned";
    if (failed) {
      await base44.entities.Payment.update(payment.id, {
        status: "rejected",
        note: `Paystack transaction ${transaction.status}.`,
      });
      await updateApplicationPayment(base44, payment, "failed");
    }
    return { status: failed ? "failed" : "pending", reference, type: payment.type };
  }

  const emailMatches = transaction.customer?.email?.toLowerCase() === email.toLowerCase();
  if (
    Number(transaction.amount) !== amountInKobo(payment.amount)
    || transaction.currency !== "NGN"
    || !emailMatches
  ) {
    fail("Paystack transaction details do not match this payment.", 409);
  }

  await base44.entities.Payment.update(payment.id, {
    status: "paid",
    paid_date: new Date().toISOString().slice(0, 10),
    note: "Verified by Paystack.",
  });
  await updateApplicationPayment(base44, payment, "paid");
  return { status: "paid", reference, type: payment.type };
}

async function executeAction(base44, email, action, payload) {
  if (action === "registerStudent") {
    const existing = await base44.entities.Student.filter({ email }, { limit: 1 });
    if (existing.items.length) fail("A student record already exists for this account.", 409);
    const settings = await readSettings(base44);
    const total = await base44.entities.Student.count({});
    const matric = `KIBU/${new Date().getFullYear()}/${String(total + 1).padStart(4, "0")}`;
    return base44.entities.Student.create({
      ...payload,
      email,
      matric_no: matric,
      status: "active",
      cgpa: 0,
      session: settings.academic_session,
    });
  }
  if (action === "submitAdmission") return submitAdmission(base44, email, payload);

  const student = await studentFor(base44, email);
  if (!student) fail("Complete your student registration first.", 400);

  if (action === "submitCourseRegistration") {
    const settings = await readSettings(base44);
    if (settings.registration_open !== "true") fail("Course registration is currently closed.");
    const existing = await base44.entities.CourseRegistration.filter(
      { student_email: student.email, session: settings.academic_session, semester: settings.active_semester },
      { limit: 1 },
    );
    if (existing.items.length) fail("You have already registered courses for this semester.", 409);
    const courses = await base44.entities.Course.filter({ id: { $in: payload.course_ids } }, { limit: 100 });
    const valid = courses.items.filter(
      (course) => course.program === student.program && course.semester === settings.active_semester,
    );
    if (!valid.length) fail("Select at least one course from your program.");
    await base44.entities.CourseRegistration.bulkCreate(
      valid.map((course) => ({
        student_id: student.id,
        student_email: student.email,
        course_id: course.id,
        course_code: course.code,
        course_title: course.title,
        units: course.units,
        program: course.program,
        session: settings.academic_session,
        semester: settings.active_semester,
      })),
    );
    return { ok: true, courses: valid.length };
  }

  if (action === "initializePayment") return initializePayment(base44, student, payload);
  if (action === "verifyPayment") return verifyPayment(base44, email, payload.reference);

  if (action === "submitUpgrade") {
    const nextTier = nextTierOf(student.program);
    if (!nextTier) fail("You are already on the highest program tier.");
    if (tierKeyOf(payload.target_program) !== nextTier.key) {
      fail(`You are only eligible to apply for ${nextTier.label}.`);
    }
    const pending = await base44.entities.UpgradeRequest.filter(
      { student_email: student.email, status: "pending" },
      { limit: 1 },
    );
    if (pending.items.length) fail("You already have a pending upgrade request.", 409);
    return base44.entities.UpgradeRequest.create({
      student_id: student.id,
      student_email: student.email,
      student_name: `${student.surname} ${student.firstname}`,
      current_program: student.program,
      target_program: payload.target_program,
      document_uri: payload.document_uri,
      status: "pending",
    });
  }

  fail("Unsupported portal action.", 400);
}

export default async function portalActions(request) {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON request body." }, 400);
  }

  const parsed = PortalAction.safeParse(body);
  if (!parsed.success) return json({ error: "Invalid portal action." }, 400);

  try {
    const client = createClientFromRequest(request);
    let user;
    try {
      user = await client.auth.me();
    } catch (error) {
      if (error?.status === 401 || error?.status === 403) return json({ error: "Unauthorized." }, 401);
      throw error;
    }
    if (!user?.email) return json({ error: "Unauthorized." }, 401);

    return json(await executeAction(client.asServiceRole, user.email, parsed.data.action, parsed.data.payload));
  } catch (error) {
    const status = Number.isInteger(error?.status) && error.status >= 400 && error.status <= 599 ? error.status : 500;
    if (status >= 500) console.error("portalActions failed", error);
    return json({ error: status >= 500 ? "Unable to complete the request." : error.message }, status);
  }
}
