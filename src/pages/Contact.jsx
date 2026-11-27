import React, { useState } from 'react';
import { Mail, Phone, MessageSquare, MapPin, CheckCircle2 } from 'lucide-react';
import './Pages.css';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="page-container">
      <div className="container">
        <div className="page-header">
          <h1 className="text-gradient" style={{ fontSize: '3rem' }}>Get in Touch</h1>
          <p style={{ color: 'var(--text-secondary)' }}>We are here to help you plan your next adventure.</p>
        </div>

        <div className="contact-grid">
          <div className="glass" style={{ padding: '40px' }}>
            <h3 style={{ marginBottom: '24px' }}>Send us a Message</h3>
            {submitted ? (
              <div style={{ padding: '24px', borderRadius: '12px', background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(74, 222, 128, 0.35)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#4ade80', fontWeight: 600, marginBottom: '8px' }}>
                  <CheckCircle2 size={20} /> Message Received!
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '16px' }}>
                  Thanks for reaching out to TravelSphere AI. Our travel team will get back to you shortly.
                </p>
                <button type="button" className="btn-primary" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="input-group">
                  <label>Your Name</label>
                  <div className="input-wrapper">
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />
                  </div>
                </div>
                <div className="input-group">
                  <label>Email Address</label>
                  <div className="input-wrapper">
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" />
                  </div>
                </div>
                <div className="input-group">
                  <label>Message</label>
                  <textarea required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your message..." rows="5"></textarea>
                </div>
                <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>Send Message</button>
              </form>
            )}
          </div>

          <div>
            <div className="glass" style={{ padding: '40px' }}>
              <h3 style={{ marginBottom: '30px' }}>Contact Information</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,122,89,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-accent)' }}><Mail size={18} /></div>
                  <div><h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Email</h4><p>hello@travelsphere.com</p></div>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,122,89,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-accent)' }}><Phone size={18} /></div>
                  <div><h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Phone</h4><p>+1 (555) 123-4567</p></div>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,122,89,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-accent)' }}><MessageSquare size={18} /></div>
                  <div><h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Live Chat</h4><p>Available 24/7</p></div>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,122,89,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-accent)' }}><MapPin size={18} /></div>
                  <div><h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Address</h4><p>TravelSphere HQ, Tech City</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
