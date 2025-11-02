import { useState, useEffect } from 'react';
import Head from 'next/head';
import { storage } from '../lib/storage';
import EmailCard from '../components/EmailCard';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [openaiKey, setOpenaiKey] = useState('');
  const [emails, setEmails] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [accessToken, setAccessToken] = useState('');

  useEffect(() => {
    // Load OpenAI key from localStorage
    const savedKey = storage.getOpenaiKey();
    if (savedKey) {
      setOpenaiKey(savedKey);
    }

    // Load emails from localStorage
    const savedEmails = storage.getEmails();
    if (savedEmails.length > 0) {
      setEmails(savedEmails);
    }

    // Initialize Google OAuth 2.0 client
    const initializeGoogleAuth = () => {
      if (window.google && window.google.accounts && window.google.accounts.oauth2) {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/gmail.readonly',
          callback: (tokenResponse) => {
            if (tokenResponse && tokenResponse.access_token) {
              setAccessToken(tokenResponse.access_token);
              setIsAuthenticated(true);
              // Get user info using the access token
              fetchUserInfo(tokenResponse.access_token);
            }
          },
        });
        window.googleAuthClient = client;
      }
    };

    // Check if Google script is already loaded
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      initializeGoogleAuth();
    } else {
      // Wait for the script to load
      const checkGoogleLoaded = () => {
        if (window.google && window.google.accounts && window.google.accounts.oauth2) {
          initializeGoogleAuth();
        } else {
          setTimeout(checkGoogleLoaded, 100);
        }
      };
      checkGoogleLoaded();
    }
  }, []);

  const fetchUserInfo = async (token) => {
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const userInfo = await response.json();
        setUser(userInfo);
      }
    } catch (error) {
      console.error('Error fetching user info:', error);
    }
  };

  const handleLogin = () => {
    if (window.googleAuthClient) {
      window.googleAuthClient.requestAccessToken();
    }
  };

  const handleLogout = () => {
    if (accessToken) {
      // Revoke the access token
      window.google.accounts.oauth2.revoke(accessToken, () => {
        console.log('Access token revoked');
      });
    }
    setIsAuthenticated(false);
    setUser(null);
    setAccessToken('');
    setEmails([]);
    storage.removeEmails();
  };

  const handleOpenaiKeyChange = (e) => {
    const key = e.target.value;
    setOpenaiKey(key);
    storage.setOpenaiKey(key);
  };

  const fetchEmails = async () => {
    if (!accessToken) return;

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=15&q=-is:chat`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch emails');
      }

      const data = await response.json();
      const emailPromises = data.messages.map(async (message) => {
        const emailResponse = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${message.id}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        return emailResponse.json();
      });

      const emailData = await Promise.all(emailPromises);
      setEmails(emailData);
      storage.setEmails(emailData);
    } catch (error) {
      console.error('Error fetching emails:', error);
      alert('Failed to fetch emails. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const classifyEmails = async () => {
    if (!openaiKey || emails.length === 0) return;

    setIsLoading(true);
    try {
      const classifiedEmails = await Promise.all(
        emails.map(async (email) => {
          const subject = email.payload.headers.find(h => h.name === 'Subject')?.value || '';
          const from = email.payload.headers.find(h => h.name === 'From')?.value || '';
          const snippet = email.snippet || '';

          const prompt = `Classify this email into one of the following categories: important, promotional, social, marketing, spam, general.

Subject: ${subject}
From: ${from}
Content: ${snippet}

Respond with only the category name in lowercase.`;

          const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${openaiKey}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o',
              messages: [{ role: 'user', content: prompt }],
              max_tokens: 10,
            }),
          });

          if (!response.ok) {
            throw new Error('Failed to classify email');
          }

          const data = await response.json();
          const category = data.choices[0].message.content.trim().toLowerCase();

          return { ...email, category };
        })
      );

      setEmails(classifiedEmails);
      storage.setEmails(classifiedEmails);
    } catch (error) {
      console.error('Error classifying emails:', error);
      alert('Failed to classify emails. Please check your OpenAI key.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-6 flex flex-col justify-center sm:py-12">
      <Head>
        <title>Email Classifier</title>
        <script src="https://accounts.google.com/gsi/client" async defer></script>
      </Head>

      <div className="relative py-3 sm:max-w-xl sm:mx-auto">
        <div className="relative px-4 py-10 bg-white shadow-lg sm:rounded-3xl sm:p-20">
          <div className="max-w-md mx-auto">
            <div className="divide-y divide-gray-200">
              <div className="py-8 text-base leading-6 space-y-4 text-gray-700 sm:text-lg sm:leading-7">
                <h1 className="text-2xl font-bold text-center mb-8">Email Classifier</h1>

                {!isAuthenticated ? (
                  <div className="text-center">
                    <button
                      onClick={handleLogin}
                      className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                    >
                      Sign in with Google
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Welcome, {user?.name}!</p>
                      <button
                        onClick={handleLogout}
                        className="mt-2 bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-sm"
                      >
                        Logout
                      </button>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        OpenAI API Key
                      </label>
                      <input
                        type="password"
                        value={openaiKey}
                        onChange={handleOpenaiKeyChange}
                        placeholder="Enter your OpenAI API key"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={fetchEmails}
                        disabled={isLoading || !accessToken}
                        className="flex-1 bg-green-500 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
                      >
                        {isLoading ? 'Loading...' : 'Fetch Emails'}
                      </button>
                      <button
                        onClick={classifyEmails}
                        disabled={isLoading || !openaiKey || emails.length === 0}
                        className="flex-1 bg-purple-500 hover:bg-purple-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
                      >
                        {isLoading ? 'Classifying...' : 'Classify Emails'}
                      </button>
                    </div>

                    {emails.length > 0 && (
                      <div className="mt-6">
                        <h2 className="text-lg font-semibold mb-4">Emails ({emails.length})</h2>
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                          {emails.map((email, index) => (
                            <EmailCard key={email.id || index} email={email} />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}