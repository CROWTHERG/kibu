import { createFileRoute, redirect } from "@tanstack/react-router";
import CourseRegistrationPanel from "@/components/portal/CourseRegistrationPanel";
import { getStudentCourses } from "@/lib/portal-fns";

export const Route = createFileRoute("/_authed/portal/courses")({
  ssr: false,
  loader: async () => {
    const data = await getStudentCourses();
    if (!data.student) throw redirect({ to: "/onboarding" });
    return data;
  },
  head: () => ({ meta: [{ title: "My Courses – KIBU" }] }),
  component: CoursesPage,
});

function CoursesPage() {
  const { student, available, registered, settings } = Route.useLoaderData();
  return (
    <CourseRegistrationPanel
      student={student}
      available={available}
      registered={registered}
      settings={settings}
    />
  );
}