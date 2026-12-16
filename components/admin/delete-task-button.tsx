"use client";

import { deleteTask } from "@/lib/actions/tasks";
import { quietClass } from "@/components/admin/ui";
import { t } from "@/lib/i18n";

export function DeleteTaskButton({ id, title, returnTo }: { id: string; title: string; returnTo: string }) {
  const message = t.admin.deleteTaskConfirm.replace("{title}", title);
  return (
    <form
      action={deleteTask}
      onSubmit={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <button className={`${quietClass} text-clay`}>{t.admin.deleteTask}</button>
    </form>
  );
}
