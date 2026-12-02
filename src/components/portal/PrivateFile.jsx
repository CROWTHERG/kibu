import { useEffect, useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function PrivateFile({ fileUri, image = false, alt = "", label = "View document", className = "" }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setUrl(null);
    setFailed(false);
    if (!fileUri) return;
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri })
      .then((res) => {
        if (alive) setUrl(res.signed_url);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [fileUri]);

  if (!fileUri) return <span className="text-sm text-muted-foreground">Not uploaded</span>;
  if (failed) return <span className="text-sm text-muted-foreground">File unavailable</span>;
  if (!url)
    return (
      <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
      </span>
    );
  if (image)
    return (
      <img
        src={url}
        alt={alt}
        className={className || "h-32 w-28 rounded-lg border border-border object-cover"}
      />
    );
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
    >
      <FileText className="h-4 w-4" /> {label}
    </a>
  );
}