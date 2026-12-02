import { jsPDF } from "jspdf";
import { formatNaira, tierOf } from "@/lib/programs";
import { CONTACT_EMAIL } from "@/lib/site-config";

const RED = [153, 27, 40];
const NAVY = [35, 38, 78];
const GOLD = [220, 184, 35];
const INK = [36, 40, 48];
const MUTED = [107, 113, 123];
const BORDER = [229, 231, 235];

function letterhead(doc, subtitle) {
  doc.setFillColor(...RED);
  doc.rect(0, 0, 210, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("KINGDOM INTERNATIONAL BIBLE UNIVERSITY", 105, 12, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(subtitle, 105, 19, { align: "center" });
  doc.text("Training Kingdom Ambassadors for Global Impact", 105, 24, { align: "center" });
  doc.setTextColor(25, 25, 25);
}

function receiptSection(doc, title, y) {
  doc.setFillColor(...GOLD);
  doc.roundedRect(18, y - 4, 2, 5, 1, 1, "F");
  doc.setTextColor(...NAVY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(title, 24, y);
}

function receiptField(doc, x, y, label, value, width) {
  doc.setTextColor(...MUTED);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text(label.toUpperCase(), x, y);
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(doc.splitTextToSize(String(value || "—"), width), x, y + 7);
}

function receiptDate(value) {
  if (!value) return "—";
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(date);
}

function paymentMethodLabel(method) {
  if (method === "online") return "Paystack Online Checkout";
  if (method === "bank_transfer") return "Bank Transfer";
  return String(method || "—").replaceAll("_", " ");
}

export function downloadReceipt({ student, payment, settings }) {
  const doc = new jsPDF({ format: "a4", unit: "mm" });
  const status = String(payment.status || "pending").toLowerCase();
  const isPaid = status === "paid";
  const statusColor = isPaid ? [20, 125, 88] : status === "rejected" ? RED : [165, 105, 17];
  const statusTint = isPaid ? [229, 246, 238] : status === "rejected" ? [251, 235, 237] : [252, 244, 224];
  const paidDate = receiptDate(payment.paid_date || payment.created_date?.slice(0, 10));
  const paymentType = payment.type === "school_fees" ? "School Fees" : "Application Fee";

  doc.setProperties({
    title: `KIBU ${isPaid ? "Payment Receipt" : "Payment Record"}`,
    subject: `Payment reference ${payment.reference || payment.id}`,
    author: "Kingdom International Bible University",
    creator: "KIBU Student Portal",
  });

  doc.setFillColor(...NAVY);
  doc.rect(0, 0, 210, 46, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 46, 210, 1.5, "F");
  doc.setFillColor(255, 255, 255);
  doc.circle(31, 23, 13, "F");
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.8);
  doc.circle(31, 23, 11, "S");
  doc.setTextColor(...RED);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("KIBU", 31, 24.5, { align: "center" });

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("KINGDOM INTERNATIONAL", 51, 19);
  doc.setFontSize(12);
  doc.text("BIBLE UNIVERSITY", 51, 26);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(224, 225, 235);
  doc.text("Training Kingdom Ambassadors for Global Impact", 51, 34);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.text("STUDENT FINANCE", 192, 19, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setTextColor(224, 225, 235);
  doc.text("OFFICIAL DOCUMENT", 192, 25, { align: "right" });

  doc.setFillColor(250, 247, 247);
  doc.setDrawColor(239, 226, 228);
  doc.roundedRect(18, 56, 174, 53, 3, 3, "FD");
  doc.setFillColor(...RED);
  doc.roundedRect(18, 56, 2.5, 53, 1, 1, "F");
  doc.setTextColor(...RED);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(isPaid ? "PAYMENT RECEIVED" : "PAYMENT RECORD", 27, 67);
  doc.setTextColor(...INK);
  doc.setFontSize(23);
  doc.text(formatNaira(payment.amount), 27, 84);
  doc.setTextColor(...MUTED);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(paymentType, 27, 97);

  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.4);
  doc.line(128, 64, 128, 101);
  doc.setTextColor(...MUTED);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("STATUS", 138, 67);
  doc.setFillColor(...statusTint);
  doc.roundedRect(138, 71, 42, 10, 3, 3, "F");
  doc.setTextColor(...statusColor);
  doc.setFontSize(8);
  doc.text(status.toUpperCase(), 159, 77.5, { align: "center" });
  doc.setTextColor(...MUTED);
  doc.setFontSize(7);
  doc.text(isPaid ? "DATE PAID" : "DATE", 138, 91);
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(paidDate, 138, 98);

  receiptSection(doc, "STUDENT DETAILS", 124);
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(18, 130, 174, 55, 2, 2, "FD");
  receiptField(
    doc,
    26,
    141,
    "Student name",
    `${student.surname} ${student.firstname} ${student.middlename || ""}`.trim(),
    76,
  );
  receiptField(doc, 112, 141, "Matric number", student.matric_no, 70);
  receiptField(doc, 26, 163, "Program", programLabel(student.program), 76);
  receiptField(doc, 112, 163, "Email address", student.email, 70);

  receiptSection(doc, "PAYMENT DETAILS", 199);
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(18, 205, 174, 61, 2, 2, "FD");
  receiptField(doc, 26, 216, "Payment type", paymentType, 76);
  receiptField(doc, 112, 216, "Academic session", settings?.academic_session, 70);
  receiptField(doc, 26, 237, "Payment method", paymentMethodLabel(payment.method), 76);
  receiptField(doc, 112, 237, "Transaction date", paidDate, 70);
  receiptField(doc, 26, 256, "Paystack reference", payment.reference || payment.id, 158);

  doc.setDrawColor(...BORDER);
  doc.line(18, 275, 192, 275);
  doc.setTextColor(...MUTED);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text(
    isPaid
      ? "Computer-generated receipt. Please retain this document for your records."
      : "This payment record is not proof of payment until the status is Paid.",
    18,
    282,
  );
  doc.setFont("helvetica", "bold");
  doc.text(`CONTACT  •  ${CONTACT_EMAIL}`, 192, 282, { align: "right" });
  doc.save(`KIBU-Receipt-${payment.reference || payment.id}.pdf`);
}

export function downloadTranscript({ student, results, cgpa }) {
  const doc = new jsPDF();
  letterhead(doc, "Unofficial Academic Transcript");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`${student.surname} ${student.firstname}`, 18, 40);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`${student.matric_no || "—"}  •  ${student.program}  •  ${student.email}`, 18, 46);

  let y = 58;
  doc.setFont("helvetica", "bold");
  doc.text("Code", 18, y);
  doc.text("Course Title", 42, y);
  doc.text("Units", 132, y);
  doc.text("Score", 150, y);
  doc.text("Grade", 172, y);
  doc.text("Points", 188, y);
  doc.setDrawColor(200, 200, 200);
  doc.line(18, y + 2, 195, y + 2);
  doc.setFont("helvetica", "normal");
  y += 9;

  for (const r of results) {
    if (y > 260) {
      doc.addPage();
      y = 25;
    }
    doc.text(r.course_code || "—", 18, y);
    doc.text(String(r.course_title || "").slice(0, 42), 42, y);
    doc.text(String(r.units || 0), 132, y);
    doc.text(String(r.score ?? "—"), 150, y);
    doc.text(String(r.grade || "—"), 172, y);
    doc.text(String(r.points ?? "—"), 188, y);
    y += 7;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`CGPA: ${Number(cgpa || 0).toFixed(2)} / 4.00`, 18, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90, 90, 90);
  doc.text("Unofficial transcript generated from the student portal.", 18, 285);
  doc.save(`KIBU-Transcript-${student.matric_no || student.id}.pdf`);
}

export function downloadCourseForm({ student, courses, settings }) {
  const doc = new jsPDF();
  letterhead(doc, "Course Registration Form");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(`Session: ${settings?.academic_session || "—"}   Semester: ${settings?.active_semester || "—"}`, 18, 40);
  doc.setFont("helvetica", "normal");
  doc.text(`${student.surname} ${student.firstname}  •  ${student.matric_no || "—"}`, 18, 47);
  doc.text(`${student.program}`, 18, 53);

  let y = 66;
  doc.setFont("helvetica", "bold");
  doc.text("Code", 18, y);
  doc.text("Course Title", 46, y);
  doc.text("Units", 180, y);
  doc.line(18, y + 2, 192, y + 2);
  doc.setFont("helvetica", "normal");
  y += 9;
  let units = 0;
  for (const c of courses) {
    doc.text(c.course_code, 18, y);
    doc.text(String(c.course_title || "").slice(0, 52), 46, y);
    doc.text(String(c.units || 0), 180, y);
    units += Number(c.units || 0);
    y += 7;
  }
  doc.setFont("helvetica", "bold");
  doc.text(`Total Units: ${units}`, 18, y + 8);
  doc.save(`KIBU-Course-Form-${student.matric_no || student.id}.pdf`);
}

export function programLabel(name) {
  return tierOf(name)?.label || name;
}