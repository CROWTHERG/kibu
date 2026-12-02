// 4.00 maximum CGPA scale.
export const GRADE_SCALE = [
  { min: 70, grade: "A", points: 4 },
  { min: 60, grade: "B", points: 3 },
  { min: 50, grade: "C", points: 2 },
  { min: 45, grade: "D", points: 1 },
  { min: 0, grade: "F", points: 0 },
];

export function gradeFor(score) {
  const value = Number(score);
  const row = GRADE_SCALE.find((g) => value >= g.min) || GRADE_SCALE[GRADE_SCALE.length - 1];
  return { grade: row.grade, points: row.points };
}

export function gpaOf(rows = []) {
  let units = 0;
  let quality = 0;
  for (const row of rows) {
    const u = Number(row.units || 0);
    units += u;
    quality += u * Number(row.points || 0);
  }
  return { units, quality, gpa: units ? Math.round((quality / units) * 100) / 100 : 0 };
}

export function classify(cgpa) {
  if (cgpa >= 3.5) return "Distinction";
  if (cgpa >= 3.0) return "Upper Credit";
  if (cgpa >= 2.0) return "Lower Credit";
  if (cgpa > 0) return "Pass";
  return "—";
}