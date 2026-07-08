import { useCallback, useEffect, useMemo, useState } from "react";
import mockData from "../mock-data/file-system.json";
import CreateFolderButton from "./CreateFolder";
import CreateFileButton from "./CreateFile";

const MOCKING_MODE = false;
const FOLDERS_ENDPOINT = "/api/folders/";
const FILES_ENDPOINT = "/api/files/";

type FileItem = {
  id: number;
  name: string;
  folder_id: number;
};

type FolderItem = {
  id: number;
  name: string;
  parent_id: number | null;
};

type DisplayItem = {
  id: number;
  name: string;
  kind: "folder" | "file";
  parent_id?: number | null;
  folder_id?: number;
};

function FileSearch({
  onResults,
  onClear,
  onSuggestionSelect,
  currentFolderId,
}: {
  onResults: (items: DisplayItem[]) => void;
  onClear?: () => void;
  onSuggestionSelect?: (file: FileItem) => void;
  currentFolderId?: number | 0;
}) {
  const [name, setName] = useState("");
  const [suggestions, setSuggestions] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const doSearch = useCallback(
    async (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        if (MOCKING_MODE) {
          const fileResults = mockData.files
            .filter((file) =>
              file.name.toLowerCase().startsWith(trimmed.toLowerCase())
            )
            .slice(0, 10);

          setSuggestions(fileResults);
          onResults(fileResults.map((file) => ({ ...file, kind: "file" as const })));
          return;
        }

        const folderQuery = currentFolderId ? `&folder_id=${currentFolderId}` : "";
        const response = await fetch(
          `${FILES_ENDPOINT}?limit=10&name=${encodeURIComponent(trimmed)}${folderQuery}`
        );
        if (!response.ok) {
          throw new Error("Failed to search files");
        }

        const files = (await response.json()) as FileItem[];
        const fileResults = files.slice(0, 10);
        setSuggestions(fileResults);
        onResults(fileResults.map((file) => ({ ...file, kind: "file" as const })));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Search failed");
      } finally {
        setLoading(false);
      }
    },
    [currentFolderId, onResults]
  );

  return (
    <div className="flex w-full flex-col gap-3">
      <input
        value={name}
        onChange={(e) => {
          const newValue = e.target.value;
          setName(newValue);
          if (!newValue.trim()) {
            setSuggestions([]);
            setError(null);
            onClear?.();
            return;
          }

          void doSearch(newValue);
        }}
        placeholder="Search files by name"
        className="flex-1 rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none ring-0 transition focus:border-sky-500"
      />

      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      {loading ? <p className="text-sm text-slate-500">Searching...</p> : null}

      {suggestions.length > 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-500">
            Matching files
          </p>
          <ul className="space-y-2">
            {suggestions.map((file) => (
              <li key={file.id}>
                <button
                  type="button"
                  onClick={() => {
                    setName(file.name);
                    setSuggestions([]);
                    onSuggestionSelect?.(file);
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-sm text-slate-800 transition hover:bg-slate-50"
                >
                  {file.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function Welcome() {
  const [search, setSearch] = useState("");
  const [currentFolderId, setCurrentFolderId] = useState<number>(0);
  const [path, setPath] = useState<FolderItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFolderContents = useCallback(async (folderId: number) => {
    if (MOCKING_MODE) {
      return;
    }

    console.log("Loading folder contents for ID:", folderId);
    setCurrentFolderId(folderId);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${FOLDERS_ENDPOINT}?parent_id=${folderId}`);
      if (!response.ok) {
        throw new Error("Failed to load folder contents");
      }
      const folderContent = (await response.json()) as FolderItem[];
      console.log("Fetched folder contents:", folderContent);
      setFolders(folderContent ?? []);
      const response2 = await fetch(`${FILES_ENDPOINT}?folder_id=${folderId}`);
      if (!response2.ok) {
        throw new Error("Failed to load file contents");
      }
      const files = (await response2.json()) as FileItem[];
      console.log("Fetched file contents:", files);
      setFiles(files ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load folder contents");
    } finally {
      setLoading(false);
    }
  }, []);

  const openFolder = useCallback(
    async (folder: FolderItem, isBreadcrumbNavigation = false) => {
      if (MOCKING_MODE) {
        return;
      }

      setPath((previousPath) => {
        if (isBreadcrumbNavigation) {
          const existingIndex = previousPath.findIndex((node) => node.id === folder.id);
          return existingIndex >= 0 ? previousPath.slice(0, existingIndex + 1) : [...previousPath, folder];
        }
        return [...previousPath, folder];
      });

      await loadFolderContents(folder.id);
    },
    [loadFolderContents]
  );

  useEffect(() => {
    setPath([{ id: 0, name: "This PC", parent_id: null }]);
    void loadFolderContents(0);
  }, [loadFolderContents]);

  const Breadcrumbs = ({
    items,
    onNavigate,
  }: {
    items: FolderItem[];
    onNavigate: (folder: FolderItem, index: number) => void;
  }) => (
    <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
      {items.map((folder, index) => (
        <span key={folder.id} className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate(folder, index)}
            className={`rounded px-2 py-1 transition ${
              index === items.length - 1
                ? "font-semibold text-slate-900"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
            disabled={index === items.length - 1}
          >
            {folder.name}
          </button>
          {index < items.length - 1 ? <span className="text-slate-400">/</span> : null}
        </span>
      ))}
    </nav>
  );

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    const mockItems = [
      ...mockData.folders.map((folder) => ({ ...folder, kind: "folder" as const })),
      ...mockData.files.map((file) => ({ ...file, kind: "file" as const })),
    ];

    const liveItems = [
      ...folders.map((folder) => ({ ...folder, kind: "folder" as const })),
      ...files.map((file) => ({ ...file, kind: "file" as const })),
    ];
    const sourceItems: DisplayItem[] = MOCKING_MODE ? mockItems : liveItems;

    if (!query) {
      return sourceItems;
    }

    return sourceItems.filter((item) => item.name.toLowerCase().includes(query));
  }, [files, folders, search]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">
                File manager
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl">
                Find your files instantly
              </h1>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                {MOCKING_MODE
                  ? "Search files across all folders and subfolders from the mocked backend response."
                  : "Search files across all folders and subfolders in the backend."}
              </p>
            </div>

            <FileSearch
              currentFolderId={0}
              onClear={() => void loadFolderContents(0)}
              onSuggestionSelect={(file) => void loadFolderContents(file.folder_id)}
              onResults={(items) => {
                setFiles(items.filter((item) => item.kind === "file") as FileItem[]);
                setFolders(items.filter((item) => item.kind === "folder") as FolderItem[]);
              }}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Results</h2>
              <p className="text-sm text-slate-500">
                {MOCKING_MODE
                  ? `Showing ${filteredItems.length} items from the mocked dataset`
                  : loading
                    ? "Loading folders from the backend..."
                    : error
                      ? error
                      : `Showing ${filteredItems.length} folders from the backend`}
              </p>
            </div>
          </div>
          <div className="mb-4">
            <Breadcrumbs
              items={path}
              onNavigate={(folder, index) => {
                if (index === path.length - 1) return;
                setPath((previousPath) => previousPath.slice(0, index + 1));
                void loadFolderContents(folder.id);
              }}
            />
          </div>
          <FileSearch
            currentFolderId={currentFolderId}
            onClear={() => void loadFolderContents(0)}
            onSuggestionSelect={(file) => void loadFolderContents(file.folder_id)}
            onResults={(items) => {
              setFiles(items.filter((item) => item.kind === "file") as FileItem[]);
              setFolders(items.filter((item) => item.kind === "folder") as FolderItem[]);
            }}
          />

          {filteredItems.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => (
                <div
                  key={`${item.kind}-${item.id}`}
                  className="flex items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (item.kind === "folder") {
                        void openFolder({
                          id: item.id,
                          name: item.name,
                          parent_id: item.parent_id ?? null,
                        });
                      }
                    }}
                    className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:border-sky-400 hover:bg-sky-50"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-200 text-lg">
                      {item.kind === "folder" ? "📁" : "📄"}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        {item.name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {item.kind === "folder" ? "Folder" : "File"}
                      </p>
                    </div>
                  </button>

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
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
              No items matched your search.
            </div>
          )}
        </section>
        <div className="flex gap-4">
          <CreateFolderButton onCreated={() => loadFolderContents(currentFolderId)} currentFolderId={currentFolderId} />
          <CreateFileButton onCreated={() => loadFolderContents(currentFolderId)} currentFolderId={currentFolderId} />
        </div>
      </div>
    </main>
  );
}
