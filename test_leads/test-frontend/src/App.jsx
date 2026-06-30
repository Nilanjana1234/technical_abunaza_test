import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

const API_BASE_URL = '/api';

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
  const [followUpDate, setFollowUpDate] = useState('');
  const [notes, setNotes] = useState('');
  const [notification, setNotification] = useState('');

  const fetchDetails = () => {
    setLoading(true);
    setError(null);

    fetch(`${API_BASE_URL}/leads/${leadId}`)
      .then((response) => response.json())
      .then((data) => {
        setLead(data.data || null);
        setLoading(false);
      })
      .catch((error) => {
        setError(error);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (leadId) {
      fetchDetails();
    }
  }, [leadId]);

  const handleStatusChange = (status) => {
    setError(null);
    setNotification('');

    fetch(`${API_BASE_URL}/leads/${leadId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          throw new Error(data.error);
        }
        setLead((currentLead) => currentLead ? { ...currentLead, status } : currentLead);
        setNotification('Status updated successfully');
        fetchDetails();
      })
      .catch((error) => {
        setError(error);
      });
  };

  const handleAddFollowUp = (e) => {
    e.preventDefault();
    setError(null);
    setNotification('');

    fetch(`${API_BASE_URL}/leads/${leadId}/follow-ups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ followup_date: followUpDate, notes }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          throw new Error(data.error);
        }
        setNotification('Follow-up added successfully');
        setFollowUpDate('');
        setNotes('');
        fetchDetails();
      })
      .catch((error) => {
        setError(error);
      });
  };

  if (loading) {
    return <p>Loading lead details...</p>;
  }

  if (error) {
    return (
      <div>
        <button onClick={() => setCurrentScreen(['list'])}>Back to List</button>
        <p>Error: {error.message}</p>
      </div>
    );
  }

  if (!lead) {
    return (
      <div>
        <button onClick={() => setCurrentScreen(['list'])}>Back to List</button>
        <p>No lead found.</p>
      </div>
    );
  }

  const followUps = lead.follow_ups || lead.followUps || [];

  return (
    <div>
      <button onClick={() => setCurrentScreen(['list'])} style={{ marginBottom: '1rem' }}>
        Back to List
      </button>

      {notification && <p style={{ color: 'green' }}>{notification}</p>}

      <h2>Lead Details</h2>
      <p><strong>Name:</strong> {lead.name}</p>
      <p><strong>Email:</strong> {lead.email}</p>
      <p><strong>Phone:</strong> {lead.phone || 'N/A'}</p>
      <p><strong>Source:</strong> {lead.source || 'N/A'}</p>
      <p><strong>Status:</strong> {lead.status}</p>

      <div style={{ margin: '1rem 0' }}>
        <strong>Update status:</strong>
        <div style={{ marginTop: '0.5rem' }}>
          <button onClick={() => handleStatusChange('contacted')} style={{ marginRight: '0.5rem' }}>Contacted</button>
          <button onClick={() => handleStatusChange('qualified')} style={{ marginRight: '0.5rem' }}>Qualified</button>
          <button onClick={() => handleStatusChange('lost')}>Lost</button>
        </div>
      </div>

      <form onSubmit={handleAddFollowUp} style={{ marginTop: '1rem' }}>
        <div>
          <label>Follow-up date:</label>
          <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} required />
        </div>
        <div style={{ marginTop: '0.5rem' }}>
          <label>Notes:</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} required />
        </div>
        <button type="submit" style={{ marginTop: '0.5rem' }}>Add Follow-Up</button>
      </form>

      <h3>Follow-ups</h3>
      {followUps.length > 0 ? (
        <ul>
          {followUps.map((followUp) => (
            <li key={followUp.id}>
              <strong>{followUp.followup_date || followUp.date}</strong> - {followUp.follow_up_notes || followUp.notes || followUp.note || 'No notes'}
            </li>
          ))}
        </ul>
      ) : (
        <p>No follow-ups yet.</p>
      )}
    </div>
  );
}

export default App
