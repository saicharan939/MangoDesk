import React, { useState, useCallback } from 'react';

// Helper component for icons
const Icon = ({ path, className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d={path} />
  </svg>
);

const UploadIcon = () => <Icon path="M12 16.5V3.75m0 12.75l-3.75-3.75M12 16.5l3.75-3.75M3 18.75h18" />;
const SparklesIcon = () => <Icon path="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.47 2.118 2.25 2.25 0 01-2.47-2.118c0-.62.28-1.22.754-1.624.474-.404 1.08-1.212 1.08-1.212a3 3 0 005.78-1.128zM16.47 8.878a3 3 0 00-5.78-1.128 2.25 2.25 0 01-2.47-2.118 2.25 2.25 0 012.47-2.118c.62 0 1.22.28 1.624.754.404.474 1.212 1.08 1.212 1.08a3 3 0 005.78 1.128z" />;
const ShareIcon = () => <Icon path="M7.217 10.907a2.25 2.25 0 100 2.186m7.633.44a2.25 2.25 0 100 2.186m0-2.186a2.25 2.25 0 110-2.186m0 2.186l-7.633.44m7.633-2.626l-7.633-.44" />;
const EditIcon = () => <Icon path="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />;


// Main App Component
export default function App() {
  // State variables to hold the application's data and status
  const [transcript, setTranscript] = useState('');
  const [prompt, setPrompt] = useState('Summarize in bullet points for executives');
  const [summary, setSummary] = useState('');
  const [recipients, setRecipients] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [fileName, setFileName] = useState('');

  /**
   * Handles the file upload event.
   * Reads the text content of the selected file and updates the state.
   */
  const handleFileChange = useCallback((event) => {
    const file = event.target.files[0];
    if (file && file.type === "text/plain") {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTranscript(e.target.result);
        setFileName(file.name);
        setStatusMessage(''); // Clear previous status
      };
      reader.onerror = () => {
        setStatusMessage('Error reading file.');
        setFileName('');
        setTranscript('');
      };
      reader.readAsText(file);
    } else {
      setStatusMessage('Please upload a valid .txt file.');
      setFileName('');
      setTranscript('');
    }
  }, []);

  /**
   * Calls the Gemini API to generate a summary.
   * Constructs a detailed prompt and handles the API request/response cycle.
   */
  const generateSummary = useCallback(async () => {
    if (!transcript) {
      setStatusMessage('Please upload a transcript first.');
      return;
    }
    if (!prompt) {
      setStatusMessage('Please provide a custom instruction/prompt.');
      return;
    }

    setIsLoading(true);
    setSummary('');
    setStatusMessage('Generating summary...');

    // Construct the final prompt for the AI model
    const fullPrompt = `Based on the following transcript, please perform this task: "${prompt}".\n\nTranscript:\n---\n${transcript}`;

    try {
        let chatHistory = [];
        chatHistory.push({ role: "user", parts: [{ text: fullPrompt }] });
        const payload = { contents: chatHistory };
        const apiKey = "AIzaSyDzXufooqcWKlZxtHh5tCVz-JlXivgXbAs" // Leave empty
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}`);
        }

        const result = await response.json();
        
        if (result.candidates && result.candidates.length > 0 &&
            result.candidates[0].content && result.candidates[0].content.parts &&
            result.candidates[0].content.parts.length > 0) {
          const generatedText = result.candidates[0].content.parts[0].text;
          setSummary(generatedText);
          setStatusMessage('Summary generated successfully!');
        } else {
          throw new Error('Invalid response structure from API.');
        }

    } catch (error) {
      console.error('Error generating summary:', error);
      setStatusMessage(`Error: ${error.message || 'Could not generate summary.'}`);
    } finally {
      setIsLoading(false);
    }
  }, [transcript, prompt]);

  /**
   * Shares the summary via email using a 'mailto' link.
   * This opens the user's default email client.
   */
  const handleShare = useCallback(() => {
    if (!summary) {
      setStatusMessage('Please generate a summary before sharing.');
      return;
    }
    if (!recipients) {
      setStatusMessage('Please enter at least one recipient email.');
      return;
    }

    const subject = "Meeting Notes Summary";
    const body = encodeURIComponent(summary);
    const mailtoLink = `mailto:${recipients}?subject=${subject}&body=${body}`;
    
    // Open the user's default email client
    window.location.href = mailtoLink;
    setStatusMessage('Opened email client to share summary.');
  }, [summary, recipients]);

  // UI Card component for better structure
  const Card = ({ title, icon, children }) => (
    <div className="bg-white rounded-lg shadow-md p-6 w-full">
      <div className="flex items-center mb-4">
        <div className="bg-gray-100 rounded-full p-2 mr-4">{icon}</div>
        <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-700 flex items-center justify-center p-4">
      <main className="max-w-4xl w-full mx-auto space-y-6">
        <header className="text-center">
          <h1 className="text-4xl font-bold text-gray-900">AI Meeting Summarizer</h1>
          <p className="text-lg text-gray-600 mt-2">Upload, summarize, and share your meeting transcripts effortlessly.</p>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          {/* --- Input Section --- */}
          <Card title="Step 1: Input" icon={<UploadIcon />}>
            <div>
              <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-1">
                Upload Transcript (.txt)
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                      <span>Upload a file</span>
                      <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".txt" onChange={handleFileChange} />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">{fileName || 'Plain text up to 10MB'}</p>
                </div>
              </div>
            </div>
            
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-700">
                Custom Instruction / Prompt
              </label>
              <textarea
                id="prompt"
                rows={3}
                className="mt-1 bg-white block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., Highlight only action items"
              />
            </div>

            <button
              onClick={generateSummary}
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <SparklesIcon />
                  Generate Summary
                </>
              )}
            </button>
          </Card>

          {/* --- Output Section --- */}
          <div className="space-y-6">
            <Card title="Step 2: Edit Summary" icon={<EditIcon />}>
              <textarea
                rows={10}
                className="block bg-white w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Your generated summary will appear here..."
              />
            </Card>

            <Card title="Step 3: Share" icon={<ShareIcon />}>
              <div>
                <label htmlFor="recipients" className="block text-sm font-medium text-gray-700">
                  Recipient Emails
                </label>
                <input
                  type="email"
                  id="recipients"
                  multiple
                  className="mt-1 bg-white block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  value={recipients}
                  onChange={(e) => setRecipients(e.target.value)}
                  placeholder="friend@example.com, colleague@example.com"
                />
              </div>
              <button
                onClick={handleShare}
                className="w-full flex justify-center items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <ShareIcon />
                Share via Email
              </button>
            </Card>
          </div>
        </div>

        {statusMessage && (
          <div className="text-center text-sm text-gray-600 bg-gray-100 p-3 rounded-md shadow-sm">
            {statusMessage}
          </div>
        )}
      </main>
    </div>
  );
}
