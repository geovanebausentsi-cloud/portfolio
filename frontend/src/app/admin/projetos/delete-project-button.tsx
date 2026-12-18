"use client";

interface DeleteProjectButtonProps {
  action: () => Promise<void>;
}

export function DeleteProjectButton({ action }: DeleteProjectButtonProps) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          "Apagar este projeto? Essa ação não pode ser desfeita.",
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="rounded border border-red-700 px-4 py-2 text-red-400 hover:bg-red-950"
      >
        Apagar projeto
      </button>
    </form>
  );
}