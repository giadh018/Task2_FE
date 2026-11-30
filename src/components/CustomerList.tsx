import { useEffect, useState } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import type { Customer } from '../types';
import CustomerForm from './CustomerForm';
import TrainingForm from './TrainingForm';
import ConfirmDelete from './ConfirmDelete';

const customerUrl = 'https://customer-rest-service-frontend-personaltrainer.2.rahtiapp.fi/api/customers';

export default function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [deleteCustomer, setDeleteCustomer] = useState<Customer | null>(null);
  const [trainingCustomer, setTrainingCustomer] = useState<Customer | null>(null);

  function loadCustomers() {
    setLoading(true);
    setError('');
    fetch(customerUrl)
      .then(response => {
        if (!response.ok) throw new Error('Could not load customers. Please reload the page.');
        return response.json();
      })
      .then(data => setCustomers(data._embedded.customers))
      .catch(error => setError(error.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadCustomers(); }, []);

  async function saveCustomer(data: Omit<Customer, '_links'>) {
    const response = await fetch(editCustomer ? editCustomer._links.self.href : customerUrl, {
      method: editCustomer ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Could not save customer. Please try again.');
    setFormOpen(false);
    setMessage(editCustomer ? 'Customer updated.' : 'Customer added.');
    loadCustomers();
  }

  async function handleDelete() {
    if (!deleteCustomer) return;
    const response = await fetch(deleteCustomer._links.self.href, { method: 'DELETE' });
    if (!response.ok) throw new Error('Could not delete customer. Please try again.');
    setDeleteCustomer(null);
    setMessage('Customer deleted.');
    loadCustomers();
  }

  const columns: GridColDef<Customer>[] = [
    {
      field: 'actions', headerName: 'Actions', width: 310, sortable: false, filterable: false,
      renderCell: params => (
        <>
          <Button size="small" onClick={() => {
            setEditCustomer(params.row); setFormOpen(true);
          }}>Edit</Button>
          <Button size="small" color="error" onClick={() => setDeleteCustomer(params.row)}>Delete</Button>
          <Button size="small" onClick={() => setTrainingCustomer(params.row)}>Add training</Button>
        </>
      ),
    },
    { field: 'firstname', headerName: 'First name', width: 140 },
    { field: 'lastname', headerName: 'Last name', width: 140 },
    { field: 'email', headerName: 'Email', width: 230 },
    { field: 'phone', headerName: 'Phone', width: 160 },
    { field: 'streetaddress', headerName: 'Street address', width: 200 },
    { field: 'postcode', headerName: 'Postcode', width: 110 },
    { field: 'city', headerName: 'City', width: 150 },
  ];

  const filteredCustomers = customers.filter(customer =>
    `${customer.firstname} ${customer.lastname} ${customer.email} ${customer.phone} ${customer.streetaddress} ${customer.postcode} ${customer.city}`
      .toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <>
      <h1>Customers</h1>
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="success" onClose={() => setMessage('')}>{message}</Alert>}
      <div className="list-controls">
        <TextField label="Search customers" value={search}
          onChange={event => setSearch(event.target.value)} size="small" />
        <Button variant="contained" onClick={() => {
          setEditCustomer(null); setFormOpen(true);
        }}>Add customer</Button>
      </div>
      <div className="table-container">
        <DataGrid rows={filteredCustomers} columns={columns}
          getRowId={row => row._links.self.href} loading={loading}
          disableRowSelectionOnClick pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} />
      </div>
      <p>Click a column heading to sort. Use Add training beside a customer to book a session.</p>
      {formOpen && <CustomerForm customer={editCustomer}
        onClose={() => setFormOpen(false)} onSave={saveCustomer} />}
      {trainingCustomer && <TrainingForm customer={trainingCustomer}
        onClose={() => setTrainingCustomer(null)} onSave={() => {
          setTrainingCustomer(null); setMessage('Training added. Open Trainings to view it.');
        }} />}
      {deleteCustomer && <ConfirmDelete
        message={`Delete ${deleteCustomer.firstname} ${deleteCustomer.lastname}? All their training sessions will also be deleted.`}
        onClose={() => setDeleteCustomer(null)} onConfirm={handleDelete} />}
    </>
  );
}
