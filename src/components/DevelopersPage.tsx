import React from 'react';
import { Terminal, Code, Cpu, Globe, Key, Book, ArrowRight, Server, Zap } from 'lucide-react';
import { BackButton } from './BackButton';

export const DevelopersPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12 md:py-20 animate-in fade-in duration-300 w-full">
      <BackButton onClick={onBack} className="mb-8" />
      {/* Hero Section */}
      <div className="text-center mb-16">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Terminal className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-zinc-900 dark:text-white mb-6 tracking-tight">
          Build with Videx News
        </h1>
        <p className="text-lg md:text-xl text-zinc-500 dark:text-zinc-400 max-w-3xl mx-auto leading-relaxed">
          Access the power of our global video network. Use the Videx News API to integrate video playback, content management, and real-time streaming into your own applications.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button className="px-8 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold rounded-xl transition-transform hover:scale-105 flex items-center gap-2">
            Get API Keys
            <Key className="w-5 h-5" />
          </button>
          <button className="px-8 py-4 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-bold rounded-xl transition-colors border border-zinc-200 dark:border-zinc-700">
            Read Documentation
          </button>
        </div>
      </div>

      {/* Code Snippet Preview */}
      <div className="max-w-4xl mx-auto mb-20 bg-zinc-950 rounded-2xl border border-zinc-800 shadow-2xl overflow-hidden">
        <div className="flex items-center px-4 py-3 border-b border-zinc-800 bg-zinc-900">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <div className="mx-auto text-xs font-mono text-zinc-500">fetch-video.js</div>
        </div>
        <div className="p-6 overflow-x-auto">
          <pre className="text-sm font-mono text-zinc-300">
            <code>
              <span className="text-pink-400">import</span> {'{ VidexClient }'} <span className="text-pink-400">from</span> <span className="text-emerald-400">'@videx/sdk'</span>;<br/>
              <br/>
              <span className="text-zinc-500">// Initialize the SDK with your API key</span><br/>
              <span className="text-pink-400">const</span> client = <span className="text-pink-400">new</span> VidexClient(process.env.VIDEX_API_KEY);<br/>
              <br/>
              <span className="text-zinc-500">// Fetch a video stream programmatically</span><br/>
              <span className="text-pink-400">async function</span> <span className="text-blue-400">loadVideoStream</span>(videoId) {'{'}<br/>
              {'  '}<span className="text-pink-400">try</span> {'{'}<br/>
              {'    '}<span className="text-pink-400">const</span> stream = <span className="text-pink-400">await</span> client.videos.<span className="text-blue-400">getStream</span>(videoId, {'{'}<br/>
              {'      '}quality: <span className="text-emerald-400">'4k'</span>,<br/>
              {'      '}latency: <span className="text-emerald-400">'ultra-low'</span><br/>
              {'    }'});<br/>
              <br/>
              {'    '}player.<span className="text-blue-400">attachSource</span>(stream.url);<br/>
              {'  } '} <span className="text-pink-400">catch</span> (err) {'{'}<br/>
              {'    '}console.<span className="text-blue-400">error</span>(<span className="text-emerald-400">'Stream failed:'</span>, err);<br/>
              {'  }'}<br/>
              {'}'}
            </code>
          </pre>
        </div>
      </div>

      {/* API Capabilities */}
      <div className="mb-20">
        <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-10 text-center">Core Platform APIs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { icon: Server, title: 'Video Upload API', desc: 'Resumable, chunked uploads for massive video files directly from your servers or client applications.' },
            { icon: Cpu, title: 'Transcoding Engine', desc: 'Trigger complex transcoding jobs. Convert, watermark, and generate thumbnails on the fly.' },
            { icon: Zap, title: 'Live Streaming API', desc: 'Provision RTMP ingest URLs instantly and broadcast low-latency live video to millions.' },
            { icon: Globe, title: 'Global CDN Delivery', desc: 'Serve videos using our optimized edge network. Manage caching and invalidations programmatically.' },
            { icon: Code, title: 'Embed Player SDK', desc: 'Fully customizable HTML5 player. Control playback, ads, and capture analytics events via JavaScript.' },
            { icon: Book, title: 'Analytics & Webhooks', desc: 'Receive real-time event webhooks for video processing statuses and pull granular playback metrics.' }
          ].map((feature, i) => (
            <div key={i} className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-500 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">{feature.title}</h3>
              <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Support & Community */}
      <div className="bg-zinc-50 dark:bg-zinc-900 rounded-3xl p-8 md:p-12 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-8">
        <div>
          <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Need technical support?</h3>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-lg">
            Join our developer Discord community or submit a ticket to our dedicated API support engineering team.
          </p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-3 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors">
            Developer Forum
          </button>
          <a 
            href="mailto:admin@videxnews.com" 
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-colors flex items-center gap-2"
          >
            Contact Support
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
