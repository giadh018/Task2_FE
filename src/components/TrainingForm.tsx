import { useState, type FormEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { type Dayjs } from 'dayjs';
import type { Customer } from '../types';

interface Props {
  customer: Customer;
  onClose: () => void;
  onSave: () => void;
}

export default function TrainingForm({ customer, onClose, onSave }: Props) {
  const [date, setDate] = useState<Dayjs | null>(dayjs().second(0).millisecond(0));
  const [dateError, setDateError] = useState(false);
  const [activity, setActivity] = useState('');
  const [duration, setDuration] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!date || !date.isValid() || dateError || !activity.trim()
      || !Number.isInteger(Number(duration)) || Number(duration) <= 0) {
      setError('Enter a valid date, activity and positive whole number of minutes.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const response = await fetch('https://customer-rest-service-frontend-personaltrainer.2.rahtiapp.fi/api/trainings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: date.toISOString(),
          activity: activity.trim(),
          duration: Number(duration),
          customer: customer._links.self.href,
        }),
      });
      if (!response.ok) throw new Error('Could not add training. Please try again.');
      onSave();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not add training.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onClose={() => { if (!saving) onClose(); }} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Add training</DialogTitle>
        <DialogContent>
          <p>Customer: {customer.firstname} {customer.lastname}</p>
          {error && <Alert severity="error">{error}</Alert>}
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker label="Date and time" value={date} onChange={setDate}
              onError={error => setDateError(error !== null)}
              format="DD.MM.YYYY HH:mm" ampm={false} disabled={saving}
              slotProps={{ textField: { fullWidth: true, required: true, margin: 'normal' } }} />
          </LocalizationProvider>
          <TextField label="Activity" value={activity} onChange={event => setActivity(event.target.value)}
            required fullWidth margin="dense" disabled={saving} />
          <TextField label="Duration (min)" type="number" value={duration}
            onChange={event => setDuration(event.target.value)}
            slotProps={{ htmlInput: { min: 1, step: 1 } }}
            required fullWidth margin="dense" disabled={saving} />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
