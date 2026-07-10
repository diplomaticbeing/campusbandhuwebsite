import { useRef, useState } from "react";
import { toast } from "sonner";
import { ChevronDown, Download, FileUp, Loader2 } from "lucide-react";
import type { College } from "@/data/colleges";
import type { Scholarship } from "@/data/extras";
import {
  COLLEGE_CSV_TEMPLATE,
  parseCollegesCsv,
} from "@/lib/csv-import-colleges";
import {
  SCHOLARSHIP_CSV_TEMPLATE,
  parseScholarshipsCsv,
} from "@/lib/csv-import-scholarships";
import { downloadTextFile } from "@/lib/csv-utils";
import { importCollegesCsvAdmin } from "@/fn/colleges-admin";
import { importScholarshipsCsvAdmin } from "@/fn/scholarships-admin";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

type AdminSession = { clerkUserId: string; email: string };

type Props =
  | {
      kind: "colleges";
      adminSession: AdminSession;
      onImported: () => void;
    }
  | {
      kind: "scholarships";
      adminSession: AdminSession;
      onImported: () => void;
    };

export function AdminCsvImportPanel(props: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [csvText, setCsvText] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const isColleges = props.kind === "colleges";
  const template = isColleges ? COLLEGE_CSV_TEMPLATE : SCHOLARSHIP_CSV_TEMPLATE;
  const templateName = isColleges ? "colleges-template.csv" : "scholarships-template.csv";

  const preview = csvText
    ? isColleges
      ? parseCollegesCsv(csvText)
      : parseScholarshipsCsv(csvText)
    : null;

  const validCount = preview
    ? isColleges
      ? (preview as ReturnType<typeof parseCollegesCsv>).colleges.length
      : (preview as ReturnType<typeof parseScholarshipsCsv>).scholarships.length
    : 0;

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Please upload a .csv file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsText(file);
  };

  const runImport = async () => {
    if (!preview || validCount === 0) {
      toast.error("Fix CSV errors before importing");
      return;
    }
    if (preview.errors.length > 0) {
      toast.error("Resolve all row errors before importing");
      return;
    }

    setImporting(true);
    try {
      if (isColleges) {
        const { colleges } = preview as ReturnType<typeof parseCollegesCsv>;
        const result = await importCollegesCsvAdmin({
          data: { ...props.adminSession, colleges },
        });
        toast.success(`Imported ${result.imported} colleges`);
      } else {
        const { scholarships } = preview as ReturnType<typeof parseScholarshipsCsv>;
        const result = await importScholarshipsCsvAdmin({
          data: { ...props.adminSession, scholarships },
        });
        toast.success(`Imported ${result.imported} scholarships`);
      }
      setCsvText(null);
      if (inputRef.current) inputRef.current.value = "";
      props.onImported();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Import failed");
    } finally {
      setImporting(false);
    }
  };

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-xl border bg-card">
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors rounded-xl"
        >
          <span className="flex items-center gap-2 font-semibold text-sm">
            <FileUp className="h-4 w-4 text-primary" />
            Import from CSV
          </span>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="px-4 pb-4 space-y-4">
        <Alert>
          <AlertTitle>CSV format</AlertTitle>
          <AlertDescription className="space-y-2 mt-2">
            {isColleges ? (
              <>
                <p>
                  First row must be column headers (comma-separated). Use UTF-8. Max 500 rows per
                  import. Existing <code className="text-xs">id</code> values are updated (upsert).
                </p>
                <p className="font-medium text-foreground">Required columns</p>
                <p className="text-xs font-mono break-all">
                  name, city, state, type
                </p>
                <p className="font-medium text-foreground">Optional columns</p>
                <p className="text-xs font-mono break-all">
                  id, rating, ranking, established, feesPerYear, courses, tags, about,
                  placement_avgPackage, placement_highestPackage, placement_placementRate,
                  placement_topRecruiters, contact_address, contact_phone, contact_email,
                  contact_website, accent, coverImageUrl, galleryImageUrls
                </p>
                <ul className="list-disc pl-5 text-xs space-y-1">
                  <li>
                    <strong>id</strong> — URL slug (e.g. <code>iit-delhi</code>). Leave blank to
                    auto-generate from name.
                  </li>
                  <li>
                    <strong>type</strong> — <code>Public</code>, <code>Private</code>, or{" "}
                    <code>Deemed</code>
                  </li>
                  <li>
                    <strong>courses</strong>, <strong>tags</strong>, <strong>placement_topRecruiters</strong>,{" "}
                    <strong>galleryImageUrls</strong> — separate multiple values with{" "}
                    <code>|</code> (pipe), e.g. <code>B.Tech|MBA|PhD</code>
                  </li>
                  <li>
                    <strong>accent</strong> — <code>primary</code>, <code>coral</code>,{" "}
                    <code>mint</code>, or <code>amber</code> (default: primary)
                  </li>
                  <li>
                    Placement numbers: avg/highest package in <strong>LPA</strong>, rate in{" "}
                    <strong>%</strong>
                  </li>
                  <li>
                    Wrap fields containing commas in double quotes:{" "}
                    <code>&quot;Mumbai, Maharashtra&quot;</code>
                  </li>
                </ul>
              </>
            ) : (
              <>
                <p>
                  First row must be column headers. Max 500 rows. Existing ids are updated (upsert).
                </p>
                <p className="font-medium text-foreground">Required columns</p>
                <p className="text-xs font-mono break-all">
                  title, provider, amount, level, category, deadline, eligibility
                </p>
                <p className="font-medium text-foreground">Optional columns</p>
                <p className="text-xs font-mono break-all">id, coverImageUrl</p>
                <ul className="list-disc pl-5 text-xs space-y-1">
                  <li>
                    <strong>id</strong> — slug; auto-generated from title if empty
                  </li>
                  <li>
                    <strong>level</strong> — <code>UG</code>, <code>PG</code>, or <code>Both</code>
                  </li>
                  <li>
                    <strong>category</strong> — <code>Merit</code>, <code>Need</code>,{" "}
                    <code>Minority</code>, <code>Sports</code>, or <code>Women</code>
                  </li>
                </ul>
              </>
            )}
          </AlertDescription>
        </Alert>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => downloadTextFile(templateName, template)}
          >
            <Download className="h-3.5 w-3.5 mr-1" /> Download sample CSV
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => inputRef.current?.click()}
          >
            <FileUp className="h-3.5 w-3.5 mr-1" /> Choose CSV file
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </div>

        {preview && (
          <div className="space-y-3">
            <p className="text-sm">
              <span className="font-medium text-foreground">{validCount}</span> valid row
              {validCount === 1 ? "" : "s"}
              {preview.errors.length > 0 && (
                <span className="text-destructive">
                  {" "}
                  · {preview.errors.length} error{preview.errors.length === 1 ? "" : "s"}
                </span>
              )}
            </p>
            {preview.errors.length > 0 && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 max-h-40 overflow-y-auto text-xs space-y-1">
                {preview.errors.slice(0, 20).map((err) => (
                  <p key={`${err.row}-${err.message}`}>
                    Row {err.row}: {err.message}
                  </p>
                ))}
                {preview.errors.length > 20 && (
                  <p className="text-muted-foreground">…and {preview.errors.length - 20} more</p>
                )}
              </div>
            )}
            {validCount > 0 && preview.errors.length === 0 && (
              <ul className="text-xs text-muted-foreground space-y-0.5 max-h-24 overflow-y-auto">
                {(isColleges
                  ? (preview as ReturnType<typeof parseCollegesCsv>).colleges
                  : (preview as ReturnType<typeof parseScholarshipsCsv>).scholarships
                )
                  .slice(0, 5)
                  .map((item) => (
                    <li key={item.id}>
                      {isColleges
                        ? `${(item as College).name} (${item.id})`
                        : `${(item as Scholarship).title} (${item.id})`}
                    </li>
                  ))}
                {validCount > 5 && <li>…and {validCount - 5} more</li>}
              </ul>
            )}
            <Button
              type="button"
              className="rounded-full"
              disabled={importing || validCount === 0 || preview.errors.length > 0}
              onClick={() => void runImport()}
            >
              {importing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" /> Importing…
                </>
              ) : (
                <>Import {validCount} {isColleges ? "colleges" : "scholarships"}</>
              )}
            </Button>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
