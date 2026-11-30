import { useEffect, useState } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import dayjs from 'dayjs';
import type { Training } from '../types';
import ConfirmDelete from './ConfirmDelete';

export default function TrainingList() {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteTraining, setDeleteTraining] = useState<Training | null>(null);
  const [message, setMessage] = useState('');

  function loadTrainings() {
    setLoading(true);
    setError('');
    // gettrainings includes customer information in each training.
    fetch('https://customer-rest-service-frontend-personaltrainer.2.rahtiapp.fi/api/gettrainings')
      .then(response => {
        if (!response.ok) throw new Error('Could not load trainings. Please reload the page.');
        return response.json();
      })
      .then(data => setTrainings(data))
      .catch(error => setError(error.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadTrainings(); }, []);

  async function handleDelete() {
    if (!deleteTraining) return;
    const response = await fetch(
      `https://customer-rest-service-frontend-personaltrainer.2.rahtiapp.fi/api/trainings/${deleteTraining.id}`,
      { method: 'DELETE' }
    );
    if (!response.ok) throw new Error('Could not delete training. Please try again.');
    setDeleteTraining(null);
    setMessage('Training deleted.');
    loadTrainings();
  }

  const columns: GridColDef<Training>[] = [
    {
      field: 'actions', headerName: 'Actions', width: 100, sortable: false, filterable: false,
      renderCell: params => (
        <Button color="error" size="small" onClick={() => setDeleteTraining(params.row)}>Delete</Button>
      ),
    },
    {
      field: 'date', headerName: 'Date and time', type: 'dateTime', width: 210,
      // Sort actual dates, then format the displayed value using Day.js.
      valueGetter: value => new Date(value),
      valueFormatter: value => dayjs(value).format('DD.MM.YYYY HH:mm'),
    },
    { field: 'activity', headerName: 'Activity', width: 220 },
    { field: 'duration', headerName: 'Duration (min)', type: 'number', width: 150 },
    {
      field: 'customer', headerName: 'Customer', width: 220,
      valueGetter: (_value, row) => row.customer
        ? `${row.customer.firstname} ${row.customer.lastname}` : '',
    },
  ];

  const filteredTrainings = trainings.filter(training => {
    const name = training.customer
      ? `${training.customer.firstname} ${training.customer.lastname}` : '';
    const date = dayjs(training.date).format('DD.MM.YYYY HH:mm');
    return `${training.activity} ${name} ${training.duration} ${date}`
      .toLowerCase().includes(search.trim().toLowerCase());
  });

  return (
    <>
      <h1>Trainings</h1>
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')}>{message}</Alert>}
      <TextField label="Search trainings" value={search}
        onChange={event => setSearch(event.target.value)} size="small" margin="normal" />
      <div className="table-container">
        <DataGrid rows={filteredTrainings} columns={columns} loading={loading}
          disableRowSelectionOnClick pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} />
      </div>
      <p>Click a column heading to sort. Times use your device’s local timezone.</p>
      {deleteTraining && <ConfirmDelete
        message={`Delete ${deleteTraining.activity} on ${dayjs(deleteTraining.date).format('DD.MM.YYYY HH:mm')}?`}
        onClose={() => setDeleteTraining(null)} onConfirm={handleDelete} />}
    </>
  );
}
