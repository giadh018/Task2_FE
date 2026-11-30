import { AppBar, Button, Container, Toolbar, Typography } from '@mui/material';
import { HashRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import CustomerList from './components/CustomerList';
import TrainingList from './components/TrainingList';

export default function App() {
  return (
    <HashRouter>
      <AppBar position="static">
        <Toolbar className="navigation">
          <Typography variant="h6">Personal Trainer</Typography>
          <Button color="inherit" component={NavLink} to="/customers">Customers</Button>
          <Button color="inherit" component={NavLink} to="/trainings">Trainings</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg">
        <Routes>
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/trainings" element={<TrainingList />} />
          <Route path="*" element={<Navigate to="/customers" replace />} />
        </Routes>
      </Container>
    </HashRouter>
  );
}
