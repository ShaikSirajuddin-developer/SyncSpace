import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import './WorkspacePage.css';

const WorkspacePage = () => {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [workspaceName, setWorkspaceName] = useState('Workspace');
  const [inviteEmail, setInviteEmail] = useState('');

  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (!userInfo) {
      navigate('/login');
      return;
    }

    const fetchWorkspace = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        setLoading(true);
        const { data } = await axios.get(`/api/workspaces/${workspaceId}`, config);
        setWorkspaceName(data.name || 'Workspace');
      } catch (err) {
        setError('Could not fetch workspace.');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkspace();
  }, [workspaceId, navigate]);

  const handleInviteUser = async (e) => {
    e.preventDefault();
    if (!inviteEmail) return;

    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      const body = { email: inviteEmail, workspaceId };
      await axios.post('/api/invitations', body, config);
      alert('Invitation sent successfully!');
      setInviteEmail('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send invitation.');
    }
  };

  return (
    <div>
      <Navbar />
      <main className="workspace-container">
        <header className="workspace-header">
          <h1>{workspaceName}</h1>
          <Link to="/dashboard">Back to Main Dashboard</Link>
        </header>

        <section className="workspace-section">
          <h2>
            <Link to={`/workspace/${workspaceId}/kanban`}>Kanban Board</Link>
          </h2>
          <p>Organize your tasks with a drag-and-drop board.</p>
        </section>

        <section className="workspace-section">
          <h2>Team Members</h2>
          <form onSubmit={handleInviteUser} className="invite-form">
            <input
              type="email"
              placeholder="Enter user's email to invite"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
            />
            <button type="submit">Send Invite</button>
          </form>
        </section>
      </main>
    </div>
  );
};

export default WorkspacePage;