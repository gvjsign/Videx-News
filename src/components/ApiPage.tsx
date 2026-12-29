import React, { useState } from 'react';
import { Terminal, Key, Database, Webhook, Code2, Copy, CheckCircle2, Server, Box } from 'lucide-react';
import { BackButton } from './BackButton';

export const ApiPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [activeSection, setActiveSection] = useState('getting-started');
  const [copied, setCopied] = useState(false);
  
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const navItems = [
    { id: 'getting-started', label: 'Getting Started', icon: Terminal },
    { id: 'authentication', label: 'Authentication', icon: Key },
    { id: 'endpoints', label: 'Core Endpoints', icon: Database },
    { id: 'webhooks', label: 'Webhooks', icon: Webhook },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-20 animate-in fade-in duration-300 w-full flex flex-col md:flex-row gap-8 md:gap-12">
      <BackButton onClick={onBack} className="mb-8 md:hidden" />
      {/* Sidebar */}
      <div className="w-full md:w-64 shrink-0 md:sticky md:top-24 z-10 self-start">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-500 rounded-xl flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">API Reference</h1>
        </div>
        
        <nav className="space-y-1.5 flex overflow-x-auto md:block pb-4 md:pb-0 hide-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap w-full text-left ${
                  activeSection === item.id
                    ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${activeSection === item.id ? 'text-indigo-600 dark:text-indigo-500' : 'text-zinc-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 md:p-12 shadow-sm min-h-[600px]">
          <BackButton onClick={onBack} className="mb-8 hidden md:block" />
          
          {activeSection === 'getting-started' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div>
                <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">Getting Started</h2>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                  The Videx API is organized around REST. Our API has predictable resource-oriented URLs, accepts form-encoded request bodies, returns JSON-encoded responses, and uses standard HTTP response codes, authentication, and verbs.
                </p>
              </div>

              <div className="bg-zinc-50 dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Server className="w-4 h-4 text-indigo-500" /> Base URL
                </h3>
                <div className="flex items-center justify-between bg-zinc-100 dark:bg-zinc-900 px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 font-mono text-sm text-zinc-800 dark:text-zinc-300">
                  <span>https://api.videxnews.com/v1</span>
                  <button onClick={() => handleCopy('https://api.videxnews.com/v1')} className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors">
                    {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">Client Libraries</h3>
                <p className="text-zinc-600 dark:text-zinc-400 mb-4">
                  We provide official SDKs for popular languages to make integration as smooth as possible.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {['Node.js', 'Python', 'Ruby', 'Go'].map(lang => (
                    <div key={lang} className="flex items-center gap-3 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors cursor-pointer group">
                      <Box className="w-5 h-5 text-zinc-400 group-hover:text-indigo-500 transition-colors" />
                      <span className="font-semibold text-zinc-900 dark:text-white">{lang} SDK</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'authentication' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div>
                <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">Authentication</h2>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                  The Videx API uses API keys to authenticate requests. You can view and manage your API keys in the Videx Developer Dashboard.
                </p>
              </div>
              
              <div className="bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl p-6">
                <p className="text-sm text-indigo-800 dark:text-indigo-300 font-medium">
                  Your API keys carry many privileges, so be sure to keep them secure! Do not share your secret API keys in publicly accessible areas such as GitHub, client-side code, and so forth.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Bearer Token</h3>
                <p className="text-zinc-600 dark:text-zinc-400 mb-4 text-sm">
                  Authentication to the API is performed via HTTP Bearer Auth. Provide your API key as the basic auth username value.
                </p>
                
                <div className="bg-[#0d1117] rounded-xl overflow-hidden shadow-inner">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-[#161b22]">
                    <span className="text-xs text-zinc-400 font-mono">cURL Example</span>
                  </div>
                  <div className="p-4 overflow-x-auto text-sm font-mono text-zinc-300">
                    <pre><code><span className="text-pink-400">curl</span> https://api.videxnews.com/v1/videos \<br/>  -H <span className="text-green-400">"Authorization: Bearer vk_live_YOUR_API_KEY"</span></code></pre>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'endpoints' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div>
                <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">Core Endpoints</h2>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                  Explore the primary REST endpoints to interact with video resources, channel data, and analytics.
                </p>
              </div>

              {/* Endpoint block */}
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
                <div className="flex items-center gap-4 bg-zinc-50 dark:bg-zinc-950 p-4 border-b border-zinc-200 dark:border-zinc-800">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs font-bold rounded-md tracking-wider">GET</span>
                  <code className="text-sm font-mono text-zinc-900 dark:text-zinc-300">/v1/videos</code>
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-zinc-900 dark:text-white mb-2">List all videos</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">Returns a paginated list of your channel's uploaded videos, ordered by creation date.</p>
                  
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider mb-3">Response</h4>
                  <div className="bg-[#0d1117] rounded-xl p-4 overflow-x-auto text-sm font-mono text-zinc-300">
                    <pre><code>{`{
  "object": "list",
  "data": [
    {
      "id": "vid_12345",
      "object": "video",
      "title": "Introduction to AI",
      "duration": 425,
      "views": 15034,
      "status": "published"
    }
  ],
  "has_more": false
}`}</code></pre>
                  </div>
                </div>
              </div>

              {/* Endpoint block */}
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
                <div className="flex items-center gap-4 bg-zinc-50 dark:bg-zinc-950 p-4 border-b border-zinc-200 dark:border-zinc-800">
                  <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-bold rounded-md tracking-wider">POST</span>
                  <code className="text-sm font-mono text-zinc-900 dark:text-zinc-300">/v1/videos</code>
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-zinc-900 dark:text-white mb-2">Upload a new video</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">Initializes a new video upload session and returns a secure upload URL.</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'webhooks' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div>
                <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">Webhooks</h2>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                  Videx uses webhooks to notify your application when an event happens in your account. Webhooks are particularly useful for asynchronous events like when a video finishes transcoding.
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-zinc-900 dark:text-white">Supported Events</h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <code className="text-xs font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-800 dark:text-zinc-300 mb-1 inline-block">video.transcoded</code>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Occurs when a video successfully finishes processing and is ready for playback.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <code className="text-xs font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-800 dark:text-zinc-300 mb-1 inline-block">video.upload_failed</code>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Occurs when a video upload fails validation or network interruption.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <code className="text-xs font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-800 dark:text-zinc-300 mb-1 inline-block">channel.subscribed</code>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Occurs when a user subscribes to your channel.</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
};
