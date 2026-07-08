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
import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";

type CreateFolderButtonProps = {
  onCreated?: () => void | Promise<void>;
  currentFolderId: number | 0;
};

export default function CreateFolderButton({ onCreated, currentFolderId }: CreateFolderButtonProps) {
  const [open, setOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleOpen = () => setOpen(true);

  const handleClose = () => {
    setOpen(false);
    setFolderName("");
    void onCreated?.();
  };

  const handleCreate = async () => {
    if (!folderName.trim()) return;

    setLoading(true);
    console.log("Creating folder:", folderName, "in parent folder ID:", currentFolderId);
    try {
      const response = await fetch("/api/folders/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: folderName,
          parent_id: currentFolderId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create folder");
      }

      handleClose();

      // Optional:
      // refresh data here
      // navigate(...)
      // call onCreated callback
    } catch (err) {
      console.error(err);
      alert("Failed to create folder");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="contained"
        startIcon={<CreateNewFolderIcon />}
        onClick={handleOpen}
      >
        New Folder
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Folder</DialogTitle>

        <DialogContent>
          <TextField
            autoFocus
            margin="normal"
            fullWidth
            label="Folder name"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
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
              disabled={loading || !folderName.trim()}
            >
              {loading ? "Creating..." : "Create"}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
}