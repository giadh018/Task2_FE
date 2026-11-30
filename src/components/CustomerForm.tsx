import { useState, type FormEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import type { Customer } from '../types';

type CustomerData = Omit<Customer, '_links'>;

interface Props {
  customer: Customer | null;
  onClose: () => void;
  onSave: (data: CustomerData) => Promise<void>;
}

const fields: { name: keyof CustomerData; label: string }[] = [
  { name: 'firstname', label: 'First name' },
  { name: 'lastname', label: 'Last name' },
  { name: 'email', label: 'Email' },
  { name: 'phone', label: 'Phone' },
  { name: 'streetaddress', label: 'Street address' },
  { name: 'postcode', label: 'Postcode' },
  { name: 'city', label: 'City' },
];

export default function CustomerForm({ customer, onClose, onSave }: Props) {
  const [form, setForm] = useState<CustomerData>({
    firstname: customer?.firstname ?? '',
    lastname: customer?.lastname ?? '',
    email: customer?.email ?? '',
    phone: customer?.phone ?? '',
    streetaddress: customer?.streetaddress ?? '',
    postcode: customer?.postcode ?? '',
    city: customer?.city ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (fields.some(field => !form[field.name].trim())) {
      setError('Please complete every field.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(form);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save customer.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onClose={() => { if (!saving) onClose(); }} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{customer ? 'Edit customer' : 'Add customer'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error">{error}</Alert>}
          {fields.map(field => (
            <TextField key={field.name} label={field.label} value={form[field.name]}
              onChange={event => setForm({ ...form, [field.name]: event.target.value })}
              type={field.name === 'email' ? 'email' : 'text'}
              required fullWidth margin="dense" disabled={saving} />
          ))}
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
