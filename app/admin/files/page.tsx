import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { FileFilters } from "@/components/admin/file-filters";
import { RecordTable, SortHead, sortMark } from "@/components/admin/record-table";
import { ListHeader } from "@/components/admin/ui";
import { getDb } from "@/lib/db";
import { meetingFiles, meetings } from "@/lib/db/schema";
import { applyFileList, fileListHref, fileListQuery, type FileSort } from "@/lib/files-list";
import { formatBytes, formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { nextSortDir } from "@/lib/list-query";
import { type SearchParams } from "@/lib/page";
import { S3NotConfiguredError, presignRecordingGet } from "@/lib/s3";
import { requireUser } from "@/lib/session";

const columns: { key: FileSort; label: string }[] = [
  { key: "name", label: t.admin.fileName },
  { key: "description", label: t.admin.description },
  { key: "meeting", label: t.admin.meeting },
  { key: "size", label: t.admin.fileSize },
  { key: "created", label: t.admin.uploadedOn },
];

const ascendingFirst: FileSort[] = ["name", "description", "meeting"];

export default async function FilesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const query = fileListQuery(params);
  const db = getDb();
  const [rows, meetingRows] = await Promise.all([
    db
      .select({
        id: meetingFiles.id,
        fileName: meetingFiles.fileName,
        description: meetingFiles.description,
        byteSize: meetingFiles.byteSize,
        objectKey: meetingFiles.objectKey,
        createdAt: meetingFiles.createdAt,
        meetingId: meetings.id,
        meetingTitle: meetings.title,
      })
      .from(meetingFiles)
      .innerJoin(meetings, eq(meetings.id, meetingFiles.meetingId))
      .orderBy(desc(meetingFiles.createdAt)),
    db.select({ id: meetings.id, title: meetings.title }).from(meetings).orderBy(desc(meetings.createdAt)),
  ]);
  const visible = applyFileList(rows, query);
  const files = await Promise.all(
    visible.map(async (row) => {
      let url: string | null = null;
      try {
        url = await presignRecordingGet(row.objectKey);
      } catch (error) {
        return {
          ...row,
          url: null,
          downloadError: error instanceof S3NotConfiguredError ? "s3_unconfigured" : "generic",
        };
      }
      return { ...row, url, downloadError: null };
    }),
  );
  const s3Missing = files.some((file) => file.downloadError === "s3_unconfigured");

  return (
    <div>
      <ListHeader title={t.nav.files} />
      {s3Missing ? <p className="mb-4 text-sm text-clay">{t.errors.s3_unconfigured}</p> : null}
      <FileFilters query={query} meetings={meetingRows} />
      <RecordTable
        minWidth="min-w-[48rem]"
        head={columns.map((column) => {
          const dir = nextSortDir(column.key, query.sort, query.dir, ascendingFirst);
          return (
            <SortHead key={column.key} href={fileListHref(query, { sort: column.key, dir })}>
              {column.label}
              {sortMark(query.sort === column.key, query.dir)}
            </SortHead>
          );
        })}
      >
        {files.map((file) => (
          <tr key={file.id} className="border-t border-line">
            <td className="px-4 py-3 align-top">
              {file.url ? (
                <a className="text-olive underline" href={file.url} target="_blank" rel="noopener noreferrer">
                  {file.fileName}
                </a>
              ) : (
                file.fileName
              )}
              {file.downloadError && file.downloadError !== "s3_unconfigured" ? (
                <p className="mt-1 text-clay">{t.errors.generic}</p>
              ) : null}
            </td>
            <td className="max-w-xs px-4 py-3 align-top whitespace-pre-wrap break-words">{file.description || "—"}</td>
            <td className="px-4 py-3 align-top">
              <Link className="text-olive underline" href={`/admin/meetings/${file.meetingId}`}>
                {file.meetingTitle}
              </Link>
            </td>
            <td className="px-4 py-3 align-top whitespace-nowrap">{formatBytes(file.byteSize)}</td>
            <td className="px-4 py-3 align-top whitespace-nowrap">{formatWhen(file.createdAt)}</td>
          </tr>
        ))}
      </RecordTable>
      {files.length === 0 ? <p className="mt-4 text-sm text-muted">{t.admin.empty}</p> : null}
    </div>
  );
}
