import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface Contact {
  resourceName: string;
  names?: { displayName: string }[];
  emailAddresses?: { value: string }[];
}

export const InviteContactsPage: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    const token = localStorage.getItem('google_access_token');
    if (!token) {
      setError('Not authenticated with Google. Please sign out and sign in again to grant access.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch('https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses&pageSize=50', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch contacts. Ensure you have granted the correct permissions.');
      }

      const data = await response.json();
      const fetchedContacts = data.connections || [];
      // Filter out contacts without email addresses
      setContacts(fetchedContacts.filter((c: Contact) => c.emailAddresses && c.emailAddresses.length > 0));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (email: string) => {
    setSelectedContacts(prev => 
      prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]
    );
  };

  const sendInvites = async () => {
    if (selectedContacts.length === 0) return;
    
    const token = localStorage.getItem('google_access_token');
    if (!token) {
      setError('Not authenticated.');
      return;
    }

    setSending(true);
    setError('');
    
    try {
      for (const email of selectedContacts) {
        const message = [
          `To: ${email}`,
          'Subject: Join me on Videx News!',
          'Content-Type: text/html; charset=utf-8',
          '',
          '<p>Hi there,</p><p>I wanted to invite you to check out <strong>Videx News</strong>, an awesome platform for news and video content.</p><p><a href="https://videx.news">Join here!</a></p>'
        ].join('\n');

        const encodedMessage = btoa(message).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

        const res = await fetch('https://gmail.googleapis.com/upload/gmail/v1/users/me/messages/send', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            raw: encodedMessage
          })
        });

        if (!res.ok) {
          throw new Error(`Failed to send to ${email}`);
        }
      }
      setSuccess(true);
      setSelectedContacts([]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-3">
          <Mail className="w-8 h-8 text-blue-600" />
          Invite via Gmail
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          Select contacts from your Google account to send them an invitation to join Videx News.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-xl flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <p className="text-sm text-emerald-800 dark:text-emerald-300">Invitations sent successfully!</p>
        </div>
      )}

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">Your Contacts</h2>
          <button 
            onClick={fetchContacts}
            disabled={loading}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
        
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800 max-h-[500px] overflow-y-auto">
          {loading && contacts.length === 0 ? (
            <div className="p-8 flex justify-center items-center">
              <Loader2 className="w-6 h-6 text-zinc-400 animate-spin" />
            </div>
          ) : contacts.length === 0 ? (
            <div className="p-8 text-center text-zinc-500">
              No contacts found with email addresses.
            </div>
          ) : (
            contacts.map((contact, idx) => {
              const email = contact.emailAddresses?.[0]?.value;
              const name = contact.names?.[0]?.displayName || email;
              if (!email) return null;
              
              const isSelected = selectedContacts.includes(email);
              
              return (
                <label key={idx} className="flex items-center gap-4 p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors">
                  <input 
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelection(email)}
                    className="w-5 h-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <div className="font-medium text-zinc-900 dark:text-zinc-100">{name}</div>
                    <div className="text-sm text-zinc-500">{email}</div>
                  </div>
                </label>
              );
            })
          )}
        </div>
        
        {contacts.length > 0 && (
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
            <button
              onClick={sendInvites}
              disabled={sending || selectedContacts.length === 0}
              className={`w-full py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors ${
                selectedContacts.length > 0 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm' 
                  : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
            >
              {sending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="w-5 h-5" />
                  Send {selectedContacts.length > 0 ? selectedContacts.length : ''} Invitations
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
