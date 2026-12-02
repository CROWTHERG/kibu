import { useState } from "react";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import StatusPill from "@/components/portal/StatusPill";
import PrivateFile from "@/components/portal/PrivateFile";
import { adminDecideUpgrade, adminListUpgrades } from "@/lib/admin-fns";

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

export const Route = createFileRoute("/_authed/admin/upgrades")({
  ssr: false,
  validateSearch: (search) => ({
    status: TABS.some((tab) => tab.key === search.status) ? search.status : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => adminListUpgrades({ data: { status: deps.status || "pending" } }),
  head: () => ({ meta: [{ title: "Program Upgrades – KIBU Admin" }] }),
  component: UpgradesAdminPage,
});

function UpgradesAdminPage() {
  const requests = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const decide = useServerFn(adminDecideUpgrade);
  const [comments, setComments] = useState({});
  const [busyId, setBusyId] = useState("");

  const act = async (request, status) => {
    setBusyId(request.id);
    try {
      await decide({ data: { id: request.id, status, comment: comments[request.id] || undefined } });
      await router.invalidate();
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Program Upgrades</h1>
        <p className="text-sm text-muted-foreground">
          Review credential documents and move students to the next program tier.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => navigate({ to: "/admin/upgrades", search: { status: tab.key } })}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              (search.status || "pending") === tab.key
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {requests.length ? (
        <div className="space-y-4">
          {requests.map((request) => (
            <Panel key={request.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-base font-bold text-foreground">{request.student_name}</p>
                  <p className="text-xs text-muted-foreground">{request.student_email}</p>
                  <p className="mt-2 text-sm text-foreground">
                    {request.current_program} → <strong>{request.target_program}</strong>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Requested {(request.created_date || "").slice(0, 10)}
                  </p>
                  <div className="mt-2">
                    <PrivateFile fileUri={request.document_uri} label="View uploaded credential" />
                  </div>
                </div>
                <StatusPill status={request.status} />
              </div>

              {request.status === "pending" && (
                <div className="mt-4 space-y-3 border-t border-border pt-4">
                  <textarea
                    rows={2}
                    className="kibu-input"
                    placeholder="Comment to the student (required when rejecting)"
                    value={comments[request.id] || ""}
                    onChange={(event) =>
                      setComments((prev) => ({ ...prev, [request.id]: event.target.value }))
                    }
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" disabled={busyId === request.id} onClick={() => act(request, "approved")}>
                      {busyId === request.id ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="mr-2 h-4 w-4" />
                      )}
                      Approve upgrade
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === request.id}
                      onClick={() => act(request, "rejected")}
                    >
                      <X className="mr-2 h-4 w-4" /> Reject
                    </Button>
                  </div>
                </div>
              )}

              {request.admin_comment && (
                <p className="mt-3 rounded bg-muted/60 px-3 py-2 text-sm text-foreground">
                  Feedback: {request.admin_comment}
                </p>
              )}
            </Panel>
          ))}
        </div>
      ) : (
        <Panel>
          <p className="text-sm text-muted-foreground">No upgrade requests in this view.</p>
        </Panel>
      )}
    </div>
  );
}