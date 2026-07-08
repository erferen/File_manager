type FileItem = {
  id: number;
  name: string;
  kind: "file";
  folder_id: number;
};

type FolderItem = {
  id: number;
  name: string;
  kind: "folder";
  parent_id: number | null;
};

type DisplayItem = {
  id: number;
  name: string;
  kind: "folder" | "file";
  parent_id?: number | null;
  folder_id?: number;
};


export default function DeleteButton({ item, currentFolderId, loadFolderContents }: { item: FolderItem | FileItem | DisplayItem; currentFolderId: number; loadFolderContents: (folderId: number) => Promise<void>; }) {
    return (
    <button
        type="button"
        onClick={async () => {
            if (!confirm(`Delete "${item.name}"?`)) return;

            const endpoint =
                item.kind === "folder"
                    ? `/api/folders/${item.id}`
                    : `/api/files/${item.id}`;

            const response = await fetch(endpoint, {
                method: "DELETE",
            });

            if (response.ok) {
                await loadFolderContents(currentFolderId);
            } else {
                alert("Failed to delete.");
            }
        }}
        className="rounded-xl p-3 text-red-500 transition hover:bg-red-100 hover:text-red-700"
        title="Delete"
    >
        🗑️
    </button>)}