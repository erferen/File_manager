import { useState } from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
} from "@mui/material";
import NoteAddIcon from "@mui/icons-material/NoteAdd";

type CreateFolderButtonProps = {
  onCreated?: () => void | Promise<void>;
  currentFolderId: number | 0;
};

export default function CreateFileButton({ onCreated, currentFolderId }: CreateFolderButtonProps) {
  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleOpen = () => setOpen(true);

  const handleClose = () => {
    setOpen(false);
    setFileName("");
    void onCreated?.();
  };

  const handleCreate = async () => {
    if (!fileName.trim()) return;

    setLoading(true);
    console.log("Creating file:", fileName, "in parent folder ID:", currentFolderId);
    try {
      const response = await fetch("/api/files/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: fileName,
          folder_id: currentFolderId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create file");
      }

      handleClose();

      // Optional:
      // refresh data here
      // navigate(...)
      // call onCreated callback
    } catch (err) {
      console.error(err);
      alert("Failed to create file");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="contained"
        startIcon={<NoteAddIcon />}
        onClick={handleOpen}
      >
        New File
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create File</DialogTitle>

        <DialogContent>
          <TextField
            autoFocus
            margin="normal"
            fullWidth
            label="File name"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleCreate();
              }
            }}
          />
        </DialogContent>

        <DialogActions
          sx={{
            justifyContent: "center",
            pb: 3,
          }}
        >
          <Box>
            <Button
              variant="contained"
              onClick={handleCreate}
              disabled={loading || !fileName.trim()}
            >
              {loading ? "Creating..." : "Create"}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
}