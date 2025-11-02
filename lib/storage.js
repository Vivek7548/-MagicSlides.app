// localStorage helpers for the email classifier app

export const storage = {
  // OpenAI API key
  getOpenaiKey: () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('openai_key') || '';
    }
    return '';
  },

  setOpenaiKey: (key) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('openai_key', key);
    }
  },

  removeOpenaiKey: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('openai_key');
    }
  },

  // Emails
  getEmails: () => {
    if (typeof window !== 'undefined') {
      const emails = localStorage.getItem('emails');
      return emails ? JSON.parse(emails) : [];
    }
    return [];
  },

  setEmails: (emails) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('emails', JSON.stringify(emails));
    }
  },

  removeEmails: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('emails');
    }
  },

  // Clear all stored data
  clearAll: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('openai_key');
      localStorage.removeItem('emails');
    }
  }
};