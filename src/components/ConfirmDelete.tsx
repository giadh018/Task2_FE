import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

interface Props {
  message: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function ConfirmDelete({ message, onClose, onConfirm }: Props) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    setDeleting(true);
    setError('');
    try {
      await onConfirm();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not delete. Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog open onClose={() => { if (!deleting) onClose(); }}
      aria-labelledby="delete-title" aria-describedby="delete-message">
      <DialogTitle id="delete-title">Confirm deletion</DialogTitle>
      <DialogContent>
        <p id="delete-message">{message}</p>
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={deleting}>No</Button>
        <Button onClick={handleDelete} color="error" variant="contained" disabled={deleting}>
          {deleting ? 'Deleting...' : 'Yes, delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
