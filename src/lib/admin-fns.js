import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { gpaOf, gradeFor } from "@/lib/grading";
import { tierKeyOf } from "@/lib/programs";
import { SETTING_KEYS, readSettings } from "@/lib/portal-settings";

const assertAdmin = (context) => {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Admins only"), { status: 403 });
  }
};

const paidEmailsOf = async (b) => {
  const page = await b.entities.Payment.filter({ type: "school_fees", status: "paid" }, { limit: 500 });
  return new Set(page.items.map((p) => p.student_email));
};

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    const [studentsPage, paymentsPage, pendingUpgrades, courses] = await Promise.all([
      b.entities.Student.filter({}, { limit: 500 }),
      b.entities.Payment.filter({}, { sort: "-created_date", limit: 500 }),
      b.entities.UpgradeRequest.count({ status: "pending" }),
      b.entities.Course.count({}),
    ]);
    const students = studentsPage.items;
    const payments = paymentsPage.items;
    const paid = new Set(
      payments.filter((p) => p.type === "school_fees" && p.status === "paid").map((p) => p.student_email)
    );
    return {
      totalStudents: students.length,
      paidStudents: students.filter((s) => paid.has(s.email)).length,
      unpaidStudents: students.filter((s) => !paid.has(s.email)).length,
      pendingUpgrades,
      pendingPayments: payments.filter((p) => p.status === "pending").length,
      revenue: payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + Number(p.amount || 0), 0),
      courses,
      recent: payments.slice(0, 5),
    };
  });

const StudentFilters = z
  .object({
    search: z.string().max(80).optional(),
    program: z.string().max(80).optional(),
    fee: z.enum(["paid", "unpaid"]).optional(),
    status: z.enum(["active", "suspended"]).optional(),
  })
  .optional();

export const adminListStudents = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(StudentFilters)
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    const query = {};
    if (data?.program) query.program = data.program;
    if (data?.status) query.status = data.status;
    const [page, paid] = await Promise.all([
      b.entities.Student.filter(query, { sort: "surname", limit: 500 }),
      paidEmailsOf(b),
    ]);
    let rows = page.items.map((s) => ({ ...s, fee_status: paid.has(s.email) ? "paid" : "unpaid" }));
    const term = (data?.search || "").trim().toLowerCase();
    if (term) {
      rows = rows.filter((s) =>
        [s.surname, s.firstname, s.middlename, s.email, s.matric_no, s.program]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(term))
      );
    }
    if (data?.fee) rows = rows.filter((s) => s.fee_status === data.fee);
    return rows;
  });

export const adminGetStudent = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    const student = await b.entities.Student.get(data.id).catch((error) => {
      if (error.status === 404) return null;
      throw error;
    });
    if (!student) return null;
    const [registrations, results, payments, upgrades] = await Promise.all([
      b.entities.CourseRegistration.filter({ student_id: student.id }, { sort: "course_code", limit: 100 }),
      b.entities.Result.filter({ student_id: student.id }, { sort: "course_code", limit: 200 }),
      b.entities.Payment.filter({ student_id: student.id }, { sort: "-created_date", limit: 100 }),
      b.entities.UpgradeRequest.filter({ student_id: student.id }, { sort: "-created_date", limit: 20 }),
    ]);
    const published = results.items.filter((r) => r.published);
    return {
      student,
      registrations: registrations.items,
      results: results.items,
      payments: payments.items,
      upgrades: upgrades.items,
      cgpa: gpaOf(published).gpa,
      feeStatus: payments.items.some(
        (p) => p.type === "school_fees" && p.status === "paid" && p.program === student.program
      )
        ? "paid"
        : "unpaid",
    };
  });

export const adminUpdateStudent = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string(),
      surname: z.string().min(1).max(80).optional(),
      firstname: z.string().min(1).max(80).optional(),
      middlename: z.string().max(80).optional(),
      phone: z.string().max(40).optional(),
      address: z.string().max(500).optional(),
      program: z.string().max(80).optional(),
      status: z.enum(["active", "suspended"]).optional(),
    })
  )
  .handler(async ({ data: { id, ...patch }, context }) => {
    assertAdmin(context);
    return await context.getBase44().entities.Student.update(id, patch);
  });

export const adminListCourses = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ program: z.string().max(80).optional() }).optional())
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const query = data?.program ? { program: data.program } : {};
    const page = await context.getBase44().entities.Course.filter(query, { sort: "code", limit: 300 });
    return page.items;
  });

const CourseInput = z.object({
  code: z.string().min(1).max(20),
  title: z.string().min(1).max(120),
  units: z.number().min(1).max(12),
  program: z.string().min(1).max(80),
  semester: z.enum(["First", "Second"]),
});

export const adminSaveCourse = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(CourseInput.partial().extend({ id: z.string().optional() }))
  .handler(async ({ data: { id, ...course }, context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    if (id) return await b.entities.Course.update(id, course);
    return await b.entities.Course.create(course);
  });

export const adminDeleteCourse = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    await b.entities.CourseRegistration.deleteMany({ course_id: data.id });
    await b.entities.Course.delete(data.id);
    return { ok: true };
  });

export const adminCourseSheet = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ course_id: z.string() }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    const course = await b.entities.Course.get(data.course_id);
    const settings = await readSettings(b);
    const [regs, results] = await Promise.all([
      b.entities.CourseRegistration.filter(
        { course_id: course.id, session: settings.academic_session },
        { limit: 200 }
      ),
      b.entities.Result.filter({ course_id: course.id, session: settings.academic_session }, { limit: 200 }),
    ]);
    const emails = [...new Set(regs.items.map((r) => r.student_email))];
    const students = emails.length
      ? (await b.entities.Student.filter({ email: { $in: emails } }, { limit: 200 })).items
      : [];
    return {
      course,
      session: settings.academic_session,
      students,
      results: results.items,
      published: results.items.length > 0 && results.items.every((r) => r.published),
    };
  });

export const adminSaveResults = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      course_id: z.string(),
      session: z.string().min(1).max(20),
      entries: z
        .array(
          z.object({
            student_id: z.string(),
            student_email: z.string(),
            score: z.number().min(0).max(100),
          })
        )
        .max(300),
    })
  )
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    const course = await b.entities.Course.get(data.course_id);
    const existing = await b.entities.Result.filter(
      { course_id: course.id, session: data.session },
      { limit: 300 }
    );
    const byStudent = new Map(existing.items.map((r) => [r.student_id, r]));
    const creates = [];
    const updates = [];
    for (const entry of data.entries) {
      const { grade, points } = gradeFor(entry.score);
      const row = byStudent.get(entry.student_id);
      const base = {
        score: entry.score,
        grade,
        points,
        units: course.units,
        course_code: course.code,
        course_title: course.title,
        program: course.program,
        semester: course.semester,
        session: data.session,
      };
      if (row) updates.push({ id: row.id, ...base });
      else
        creates.push({
          ...base,
          student_id: entry.student_id,
          student_email: entry.student_email,
          course_id: course.id,
          published: false,
        });
    }
    if (creates.length) await b.entities.Result.bulkCreate(creates);
    if (updates.length) await b.entities.Result.bulkUpdate(updates);
    return { ok: true, saved: creates.length + updates.length };
  });

export const adminPublishResults = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ course_id: z.string(), session: z.string(), published: z.boolean() }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    await b.entities.Result.updateMany(
      { course_id: data.course_id, session: data.session },
      { $set: { published: data.published } }
    );
    const rows = await b.entities.Result.filter(
      { course_id: data.course_id, session: data.session },
      { limit: 300 }
    );
    const emails = [...new Set(rows.items.map((r) => r.student_email))];
    for (const email of emails) {
      const [studentPage, allResults] = await Promise.all([
        b.entities.Student.filter({ email }, { limit: 1 }),
        b.entities.Result.filter({ student_email: email, published: true }, { limit: 300 }),
      ]);
      const student = studentPage.items[0];
      if (student) await b.entities.Student.update(student.id, { cgpa: gpaOf(allResults.items).gpa });
    }
    return { ok: true };
  });

export const adminListPayments = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(
    z
      .object({
        status: z.enum(["pending", "paid", "rejected"]).optional(),
        type: z.enum(["application_fee", "school_fees"]).optional(),
      })
      .optional()
  )
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const query = {};
    if (data?.status) query.status = data.status;
    if (data?.type) query.type = data.type;
    const page = await context
      .getBase44()
      .entities.Payment.filter(query, { sort: "-created_date", limit: 300 });
    return page.items;
  });

export const adminVerifyPayment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string(),
      status: z.enum(["pending", "paid", "rejected"]),
      note: z.string().max(300).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const patch = { status: data.status, note: data.note };
    if (data.status === "paid") patch.paid_date = new Date().toISOString().slice(0, 10);
    return await context.getBase44().entities.Payment.update(data.id, patch);
  });

export const adminListUpgrades = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ status: z.enum(["pending", "approved", "rejected"]).optional() }).optional())
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const query = data?.status ? { status: data.status } : {};
    const page = await context
      .getBase44()
      .entities.UpgradeRequest.filter(query, { sort: "-created_date", limit: 200 });
    return page.items;
  });

export const adminDecideUpgrade = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string(),
      status: z.enum(["approved", "rejected"]),
      comment: z.string().max(600).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    const request = await b.entities.UpgradeRequest.get(data.id);
    const patch = {
      status: data.status,
      admin_comment: data.comment,
      decided_date: new Date().toISOString().slice(0, 10),
    };
    await b.entities.UpgradeRequest.update(data.id, patch);
    if (data.status === "approved") {
      const studentPage = await b.entities.Student.filter({ email: request.student_email }, { limit: 1 });
      const student = studentPage.items[0];
      if (student) await b.entities.Student.update(student.id, { program: request.target_program });
    }
    return { ok: true };
  });

export const adminGetSettings = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    return await readSettings(context.getBase44());
  });

export const adminSaveSettings = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      academic_session: z.string().min(4).max(20),
      active_semester: z.enum(["First", "Second"]),
      registration_open: z.boolean(),
      application_fee: z.number().min(0).max(1000000),
      bank_details: z.string().max(2000),
    })
  )
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const b = context.getBase44();
    const page = await b.entities.SiteContent.filter({ key: { $in: SETTING_KEYS } }, { limit: 20 });
    const existing = new Map(page.items.map((r) => [r.key, r]));
    const values = {
      academic_session: data.academic_session,
      active_semester: data.active_semester,
      registration_open: data.registration_open ? "true" : "false",
      application_fee: String(data.application_fee),
      bank_details: data.bank_details,
    };
    for (const [key, value] of Object.entries(values)) {
      const row = existing.get(key);
      if (row) await b.entities.SiteContent.update(row.id, { value });
      else await b.entities.SiteContent.create({ key, value, section: "portal" });
    }
    return { ok: true };
  });

export const adminPrograms = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    const page = await context.getBase44().entities.Program.filter({}, { sort: "order", limit: 50 });
    return page.items.map((p) => ({ id: p.id, title: p.title, tier: tierKeyOf(p.title) }));
  });