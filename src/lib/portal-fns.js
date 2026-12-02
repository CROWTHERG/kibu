import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { gpaOf } from "@/lib/grading";
import { nextTierOf, tierKeyOf, tierOf, tuitionFor } from "@/lib/programs";
import { feeStatusFor, readSettings } from "@/lib/portal-settings";

const studentFor = async (b, email) => {
  const page = await b.entities.Student.filter({ email }, { limit: 1 });
  return page.items[0] ?? null;
};

const invokePortalAction = async (context, action, payload) => {
  try {
    const response = await context.getBase44().functions.invoke("portalActions", { action, payload });
    return response.data;
  } catch (error) {
    if (["initializePayment", "submitAdmission"].includes(action) && error?.response?.status === 404) {
      throw new Error("Online admission and payment are unavailable in the published app. Publish the latest app version and try again.");
    }
    const remoteError = error?.response?.data?.error;
    const message = typeof remoteError === "string" ? remoteError : remoteError?.message;
    if (message) throw new Error(message);
    throw error;
  }
};

export const getMyStudent = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => studentFor(context.getBase44(), context.user.email));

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

export const submitAdmission = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(AdmissionInput)
  .handler(({ data, context }) => invokePortalAction(context, "submitAdmission", data));

export const registerStudent = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(StudentInput)
  .handler(({ data, context }) => invokePortalAction(context, "registerStudent", data));

export const getPortalOverview = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const b = context.getBase44();
    const student = await studentFor(b, context.user.email);
    if (!student) return { student: null };
    const settings = await readSettings(b);
    const [feeStatus, resultsPage, regPage, paymentPage] = await Promise.all([
      feeStatusFor(b, student),
      b.entities.Result.filter({ student_email: student.email, published: true }, { limit: 300 }),
      b.entities.CourseRegistration.filter(
        { student_email: student.email, session: settings.academic_session, semester: settings.active_semester },
        { limit: 100 }
      ),
      b.entities.Payment.filter({ student_email: student.email }, { limit: 100 }),
    ]);
    const gpa = gpaOf(resultsPage.items);
    return {
      student,
      settings,
      feeStatus,
      cgpa: gpa.gpa,
      units: gpa.units,
      registeredCourses: regPage.items.length,
      pendingPayments: paymentPage.items.filter((p) => p.status === "pending").length,
      tuition: tuitionFor(student.program),
    };
  });

export const getStudentCourses = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const b = context.getBase44();
    const student = await studentFor(b, context.user.email);
    if (!student) return { student: null, available: [], registered: [], settings: null };
    const settings = await readSettings(b);
    const [available, registered] = await Promise.all([
      b.entities.Course.filter({ program: student.program, semester: settings.active_semester }, { sort: "code", limit: 100 }),
      b.entities.CourseRegistration.filter(
        { student_email: student.email, session: settings.academic_session, semester: settings.active_semester },
        { sort: "course_code", limit: 100 }
      ),
    ]);
    return { student, settings, available: available.items, registered: registered.items };
  });

export const submitCourseRegistration = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ course_ids: z.array(z.string()).min(1).max(30) }))
  .handler(({ data, context }) => invokePortalAction(context, "submitCourseRegistration", data));

export const getStudentResults = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const b = context.getBase44();
    const student = await studentFor(b, context.user.email);
    if (!student) return { student: null, results: [], cgpa: 0, units: 0 };
    const page = await b.entities.Result.filter(
      { student_email: student.email, published: true },
      { sort: "course_code", limit: 300 }
    );
    const gpa = gpaOf(page.items);
    return { student, results: page.items, cgpa: gpa.gpa, units: gpa.units };
  });

export const getStudentPayments = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const b = context.getBase44();
    const student = await studentFor(b, context.user.email);
    if (!student) {
      return {
        student: null,
        payments: [],
        settings: null,
        feeStatus: "unpaid",
        applicationFeePaid: false,
      };
    }
    const settings = await readSettings(b);
    const [payments, feeStatus, applicationFeePayments] = await Promise.all([
      b.entities.Payment.filter({ student_email: student.email }, { sort: "-created_date", limit: 100 }),
      feeStatusFor(b, student),
      b.entities.Payment.filter(
        { student_email: student.email, type: "application_fee", status: "paid" },
        { limit: 1 },
      ),
    ]);
    return {
      student,
      settings,
      payments: payments.items,
      feeStatus,
      applicationFeePaid: applicationFeePayments.items.length > 0,
      tuition: tuitionFor(student.program),
      applicationFee: Number(settings.application_fee || 0),
    };
  });

export const initializePayment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      type: z.enum(["application_fee", "school_fees"]),
      callback_url: z.string().url(),
    })
  )
  .handler(({ data, context }) => invokePortalAction(context, "initializePayment", data));

export const verifyPayment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ reference: z.string().min(3).max(100) }))
  .handler(({ data, context }) => invokePortalAction(context, "verifyPayment", data));

export const getStudentUpgrade = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const b = context.getBase44();
    const student = await studentFor(b, context.user.email);
    if (!student) return { student: null, currentTier: null, nextTier: null, eligiblePrograms: [], requests: [] };
    const currentTier = tierOf(student.program);
    const nextTier = nextTierOf(student.program);
    const [programsPage, requestsPage] = await Promise.all([
      nextTier
        ? b.entities.Program.filter({}, { sort: "order", limit: 50 })
        : Promise.resolve({ items: [] }),
      b.entities.UpgradeRequest.filter({ student_email: student.email }, { sort: "-created_date", limit: 20 }),
    ]);
    const eligiblePrograms = programsPage.items.filter((p) => tierKeyOf(p.title) === nextTier.key);
    return { student, currentTier, nextTier, eligiblePrograms, requests: requestsPage.items };
  });

export const submitUpgrade = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ target_program: z.string().min(1).max(80), document_uri: z.string().max(500).optional() }))
  .handler(({ data, context }) => invokePortalAction(context, "submitUpgrade", data));