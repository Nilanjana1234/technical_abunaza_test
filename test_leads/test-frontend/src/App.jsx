import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

const API_BASE_URL = 'http://127.0.0.1:8000/api';

function App() {
  const [count, setCount] = useState(0)
  const [SelectedLeadId, setSelectedLeadId] = useState(null);
  const [currentScreen, setCurrentScreen] = useState(['list']);

  return (
    <>
      

      <div className="ticks"></div>
    <header style={{ backgroundColor: '#f0f0f0', padding: '1rem' }}>
      <h1>Lead Management</h1>
    </header>
     <button onClick={() => { setCurrentScreen(['list']); setSelectedLeadId(null); }} style={{ backgroundColor: '#007bff', color: '#fff', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer' ,width: '100px', margin: '10px'}}>
        List Leads
      </button>
       <button onClick={() => { setCurrentScreen(['create']); }} style={{ backgroundColor: '#28a745', color: '#fff', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer' ,width: '100px', margin: '10px'}}>
        Create Lead
      </button>
    {currentScreen[0] === 'list' && (<LeadList onViewDetails={(id) => { setSelectedLeadId(id); setCurrentScreen(['details']); }} />)}
    {currentScreen[0] === 'create' && (<CreateLead onLeadCreated={() => { setCurrentScreen(['list']); }} />)}
    {currentScreen[0] === 'details' && (<LeadDetails leadId={SelectedLeadId} setCurrentScreen={setCurrentScreen} />)}

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}
function LeadList({ onViewDetails }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/leads`)
      .then((response) => response.json())
      .then((data) => {
        setLeads(data.data || []);
        setLoading(false);
      })
      .catch((error) => {
        setError(error);
        setLoading(false);
      });
  }, []);
  return (
    <div>
      <h2>Lead List</h2>
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error.message}</p>}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id}>
              <td>{lead.name}</td>
              <td>{lead.email}</td>
              <td>{lead.status}</td>
              <td>
                <button onClick={() => onViewDetails(lead.id)}>View Details</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CreateLead({ onLeadCreated }) {
  const [formData, setFormData] = useState({ name: '', email: '',phone: '', source: 'google' });
  const [error, setError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    fetch(`${API_BASE_URL}/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    })
      .then((response) => response.json())
     .then(response => {
        if (response.error) {
          throw new Error(response.error);
        }
        onLeadCreated();
      })
      .catch((error) => {
        setError(error);
      });
  };

  return (
    <div>
      <h2>Create Lead</h2>
      {error && <p>Error: {error.message}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Name:</label>
          <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
        </div>
        <div>
          <label>Email:</label>
          <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
        </div>
        <div>
          <label>Phone:</label>
          <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
        </div>
        <div>
          <label>Source:</label>
          <select value={formData.source} onChange={(e) => setFormData({ ...formData, source: e.target.value })}>
            <option value="google">Google</option>
            <option value="facebook">Facebook</option>
            <option value="twitter">Twitter</option>
          </select>
        </div>
        <button type="submit">Create Lead</button>
      </form>
    </div>
  );
}

function LeadDetails({ leadId, setCurrentScreen }) {
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [notification, setNotification] = useState('');
  
  useEffect(() => { if (leadId) fetchDetails(); }, [leadId]);    
  
  const handleStatusChange = (status) => {
    fetch(`${API_BASE_URL}/leads/${leadId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    })
      .then((response) => response.json())
      .then((data) => {
        setLead(data.data);
        setNotification('Status updated successfully');
        fetchDetails(); // Refresh lead details after s
      })
      .catch((error) => {
        setError(error);
      });
  }
  const handleAddFollowUp = (e) => {
    e.preventDefault();
    fetch(`${API_BASE_URL}/leads/${leadId}/follow-ups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ date, note }),
    })
      .then((response) => response.json())
      .then((data) => {
        setNotification('Follow-up added successfully');
        setDate('');
        setNote('');
        fetchDetails(); // Refresh lead details after adding follow-up
      })
      .catch((error) => {
        setError(error);
      });
  };
if (!lead) {
    return <p>Loading lead details...</p>;
  }

  const fetchDetails = () => {
    fetch(`${API_BASE_URL}/leads/${leadId}`)
      .then((response) => response.json())
      .then((data) => {
        setLead(data.data);
      })
      .catch((error) => {
        setError(error);
      });
  };
}

export default App
