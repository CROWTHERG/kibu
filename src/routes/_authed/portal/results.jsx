import { createFileRoute, redirect } from "@tanstack/react-router";
import { Download, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import StatCard from "@/components/portal/StatCard";
import { classify } from "@/lib/grading";
import { getStudentResults } from "@/lib/portal-fns";
import { downloadTranscript } from "@/lib/portalPdf";

export const Route = createFileRoute("/_authed/portal/results")({
  ssr: false,
  loader: async () => {
    const data = await getStudentResults();
    if (!data.student) throw redirect({ to: "/onboarding" });
    return data;
  },
  head: () => ({ meta: [{ title: "My Results – KIBU" }] }),
  component: ResultsPage,
});

function ResultsPage() {
  const { student, results, cgpa, units } = Route.useLoaderData();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="CGPA" value={`${Number(cgpa).toFixed(2)} / 4.00`} icon={GraduationCap} />
        <StatCard label="Units completed" value={units} tone="blue" />
        <StatCard label="Classification" value={classify(cgpa)} tone="green" />
      </div>

      <Panel
        title="Published Results"
        description="Only results released by the university are shown here."
        actions={
          results.length ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => downloadTranscript({ student, results, cgpa })}
            >
              <Download className="mr-2 h-4 w-4" /> Unofficial transcript
            </Button>
          ) : null
        }
        bodyClassName="p-0"
      >
        {results.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3 text-center">Units</th>
                  <th className="px-5 py-3 text-center">Score</th>
                  <th className="px-5 py-3 text-center">Grade</th>
                  <th className="px-5 py-3 text-center">Points</th>
                  <th className="px-5 py-3">Session</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr key={row.id} className="border-t border-border">
                    <td className="px-5 py-3 font-semibold text-foreground">{row.course_code}</td>
                    <td className="px-5 py-3 text-foreground">{row.course_title}</td>
                    <td className="px-5 py-3 text-center text-foreground">{row.units}</td>
                    <td className="px-5 py-3 text-center text-foreground">{row.score}</td>
                    <td className="px-5 py-3 text-center font-bold text-primary">{row.grade}</td>
                    <td className="px-5 py-3 text-center text-muted-foreground">{row.points}</td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {row.session} · {row.semester}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-5 text-sm text-muted-foreground">
            No results have been published for you yet. Check back after the examination board releases them.
          </p>
        )}
      </Panel>
    </div>
  );
}