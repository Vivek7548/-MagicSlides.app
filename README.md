# Email Classifier

A web application that allows users to log in using Google OAuth, fetch their last 15 emails from Gmail, and classify them into different categories using OpenAI GPT-4o.

## Features

- **Google OAuth Authentication**: Secure login using Google OAuth 2.0
- **Gmail Integration**: Fetch last 15 emails from user's Gmail account
- **Email Classification**: AI-powered classification using OpenAI GPT-4o
- **Local Storage**: Store OpenAI API key and emails locally in browser
- **Responsive UI**: Clean, modern interface built with Next.js and Tailwind CSS

## Email Categories

Emails are classified into the following categories:
- **Important**: Personal or work-related emails requiring immediate attention
- **Promotional**: Sales, discounts, and marketing campaigns
- **Social**: Emails from social networks, friends, and family
- **Marketing**: Newsletters and notifications
- **Spam**: Unwanted or unsolicited emails
- **General**: If none of the above categories match

## Tech Stack

- **Frontend**: Next.js 14, React 18, Tailwind CSS
- **Authentication**: Google OAuth 2.0
- **APIs**: Gmail API, OpenAI API
- **Storage**: Browser localStorage

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- OpenAI API key
- Google Cloud account

### 2. Google Cloud Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gmail API:
   - Go to "APIs & Services" > "Library"
   - Search for "Gmail API" and enable it
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Choose "Web application" as application type
   - Add `http://localhost:3000` to "Authorized JavaScript origins"
   - Add `http://localhost:3000` to "Authorized redirect URIs"
   - Copy the Client ID

### 3. Add Test User

Due to Google's verification requirements, you need to add test users:
1. In Google Cloud Console, go to "OAuth consent screen"
2. Add `theindianappguy@gmail.com` as a test user
3. This allows the specified user to access the application during development

### 4. Environment Setup

1. Create a `.env.local` file in the project root:
   ```
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
   ```

2. Replace `your_google_client_id_here` with the Client ID from step 2.4

### 5. Install Dependencies

```bash
npm install
```

### 6. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

1. **Login**: Click "Sign in with Google" to authenticate
2. **Enter OpenAI Key**: Input your OpenAI API key (stored locally)
3. **Fetch Emails**: Click "Fetch Emails" to retrieve your last 15 emails
4. **Classify Emails**: Click "Classify Emails" to categorize them using AI

## Project Structure

```
├── components/
│   └── EmailCard.js          # Email display component
├── lib/
│   └── storage.js            # localStorage helpers
├── pages/
│   ├── _app.js              # Next.js app component
│   └── index.js             # Main application page
├── styles/
│   └── globals.css          # Global styles
├── next.config.js           # Next.js configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── postcss.config.js        # PostCSS configuration
└── package.json             # Dependencies and scripts
```

## Security Notes

- OpenAI API key is stored in browser localStorage for client-side requests
- This approach has security trade-offs (key exposure in browser)
- For production, consider server-side API calls with proper key management
- Google OAuth tokens are handled securely through Google's SDK

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Code Quality

- Follows React best practices
- Uses modern JavaScript (ES6+)
- Responsive design with Tailwind CSS
- Clean, modular component structure

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes. Please ensure compliance with Google and OpenAI terms of service.
