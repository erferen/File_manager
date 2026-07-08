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
import NoteAddIcon from "@mui/icons-material/NoteAdd";

type CreateItemButtonProps = {
    type: "folder" | "file";
  onCreated?: () => void | Promise<void>;
  currentFolderId: number | 0;
};

export default function CreateItemButton({ type, onCreated, currentFolderId }: CreateItemButtonProps) {
  const [open, setOpen] = useState(false);
  const [itemName, setItemName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleOpen = () => setOpen(true);

  const handleClose = () => {
    setOpen(false);
    setItemName("");
    void onCreated?.();
  };

  const handleCreate = async () => {
    if (!itemName.trim()) return;

    setLoading(true);
    console.log("Creating item:", itemName, "in parent folder ID:", currentFolderId);
    const url = type === "folder" ? "/api/folders/" : "/api/files/";
    const id = type === "folder" ? "parent_id" : "folder_id";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: itemName,
          [id]: currentFolderId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create ${type}`);
      }

      handleClose();

      // Optional:
      // refresh data here
      // navigate(...)
      // call onCreated callback
    } catch (err) {
      console.error(err);
      alert(`Failed to create ${type}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="contained"
        startIcon={type === "folder" ? <CreateNewFolderIcon /> : <NoteAddIcon />}
        onClick={handleOpen}
      >
        {type === "folder" ? "New Folder" : "New File"}
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{type === "folder" ? "Create Folder" : "Create File"}</DialogTitle>

        <DialogContent>
          <TextField
            autoFocus
            margin="normal"
            fullWidth
            label={`${type} name`}
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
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
              disabled={loading || !itemName.trim()}
            >
              {loading ? "Creating..." : "Create"}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
}