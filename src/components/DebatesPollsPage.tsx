import React, { useState, useMemo } from 'react';
import {
  Vote,
  MessageSquare,
  TrendingUp,
  BarChart2,
  Users,
  CheckCircle,
  Clock,
  ArrowLeft,
  Share2,
  Flame,
  Award,
  Radio,
  Play,
} from 'lucide-react';
import { Video } from '../types';

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

interface DebatePoll {
  id: string;
  title: string;
  topic: string;
  closingTime: string;
  status: 'active' | 'closed';
  totalVotes: number;
  options: PollOption[];
  moderator: string;
}

const INITIAL_POLLS: DebatePoll[] = [
  {
    id: 'poll-1',
    title: 'Should district municipal corporations mandate rooftop solar on commercial high-rises by 2027?',
    topic: 'Energy & Urban Policy',
    closingTime: 'Closes in 4 hours',
    status: 'active',
    totalVotes: 14280,
    moderator: 'K. Venkatesh (Senior Editorial Anchor)',
    options: [
      { id: 'opt-1', text: 'Yes, mandatory with property tax subsidies', votes: 8850 },
      { id: 'opt-2', text: 'Optional / voluntary incentives only', votes: 4120 },
      { id: 'opt-3', text: 'No, current grid infrastructure is not ready', votes: 1310 },
    ],
  },
  {
    id: 'poll-2',
    title: 'Which regional infrastructure project will have the greatest economic impact on coastal AP?',
    topic: 'Economy & Transport',
    closingTime: 'Closes tomorrow',
    status: 'active',
    totalVotes: 23640,
    moderator: 'A. Sharmila (Economics Editor)',
    options: [
      { id: 'opt-a', text: 'Bhogapuram International Airport & Express Corridor', votes: 11400 },
      { id: 'opt-b', text: 'Machilipatnam Deepwater Port & SEZ Industrial Zone', votes: 7920 },
      { id: 'opt-c', text: 'Ramayapatnam Port Expansion & Coastal Freight Corridor', votes: 4320 },
    ],
  },
  {
    id: 'poll-3',
    title: 'Has digital agricultural marketplace integration improved fair crop pricing for paddy farmers?',
    topic: 'Agriculture & MSP',
    closingTime: 'Concluded yesterday',
    status: 'closed',
    totalVotes: 18950,
    moderator: 'R. Satyanarayana (Rural Bureau Chief)',
    options: [
      { id: 'opt-x', text: 'Significant improvement in transparent billing', votes: 10420 },
      { id: 'opt-y', text: 'Marginal benefit, transport costs still burden farmers', votes: 6120 },
      { id: 'opt-z', text: 'No perceptible change in ground mandi prices', votes: 2410 },
    ],
  },
];

interface DebatesPollsPageProps {
  onBack?: () => void;
  onNavigate?: (page: string) => void;
  videos?: Video[];
}

export const DebatesPollsPage: React.FC<DebatesPollsPageProps> = ({ onBack, onNavigate, videos = [] }) => {
  const [polls, setPolls] = useState<DebatePoll[]>(INITIAL_POLLS);
  const [userVotes, setUserVotes] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'active' | 'closed'>('active');

  const handleVote = (pollId: string, optionId: string) => {
    if (userVotes[pollId]) return; // already voted

    setUserVotes((prev) => ({ ...prev, [pollId]: optionId }));
    setPolls((prev) =>
      prev.map((poll) => {
        if (poll.id !== pollId) return poll;
        return {
          ...poll,
          totalVotes: poll.totalVotes + 1,
          options: poll.options.map((opt) =>
            opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
          ),
        };
      })
    );
  };

  const filteredPolls = useMemo(() => {
    return polls.filter((p) => p.status === activeTab);
  }, [polls, activeTab]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 pb-20 select-none">
      {/* Header */}
      <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-8 py-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            {onBack && (
              <button
                onClick={onBack}
                className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors mr-1 cursor-pointer"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <Vote className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Prime-Time Debates & Audience Polls</span>
              <span aria-hidden="true">·</span>
              <span>Direct Citizen Voice</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Live Public Debates & Editorial Polls
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
            Cast your vote on state policy debates, urban planning decisions, and public interest issues. Results are broadcast live on prime-time bulletins.
          </p>

          {/* Tab Filter */}
          <div className="flex items-center gap-2 mt-6">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                activeTab === 'active'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              Active Debates ({polls.filter((p) => p.status === 'active').length})
            </button>
            <button
              onClick={() => setActiveTab('closed')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                activeTab === 'closed'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              Concluded Polls ({polls.filter((p) => p.status === 'closed').length})
            </button>
          </div>
        </div>
      </div>

      {/* Main Polls Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-8 space-y-6">
        {filteredPolls.map((poll) => {
          const hasVoted = !!userVotes[poll.id] || poll.status === 'closed';
          const selectedOptId = userVotes[poll.id];

          return (
            <div
              key={poll.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-mono">
                    {poll.topic}
                  </span>
                  <span className="text-xs text-zinc-400 font-mono flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{poll.closingTime}</span>
                  </span>
                </div>

                <div className="text-xs text-zinc-500 font-mono">
                  {poll.totalVotes.toLocaleString()} Total Votes Cast
                </div>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white leading-snug">
                {poll.title}
              </h2>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 mb-5">
                Moderated by {poll.moderator}
              </p>

              {/* Options & Progress Bars */}
              <div className="space-y-3">
                {poll.options.map((option) => {
                  const percentage =
                    poll.totalVotes > 0
                      ? Math.round((option.votes / poll.totalVotes) * 100)
                      : 0;
                  const isSelected = selectedOptId === option.id;

                  return (
                    <div
                      key={option.id}
                      onClick={() => handleVote(poll.id, option.id)}
                      className={`relative overflow-hidden p-4 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/40'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/60 dark:bg-zinc-800/40'
                      }`}
                    >
                      {/* Live Vote Fill Progress Bar */}
                      {hasVoted && (
                        <div
                          className="absolute inset-y-0 left-0 bg-indigo-200/50 dark:bg-indigo-900/40 transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      )}

                      <div className="relative z-10 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-zinc-400'
                            }`}
                          >
                            {isSelected && <CheckCircle className="w-3 h-3 text-white" />}
                          </div>
                          <span>{option.text}</span>
                        </div>

                        {hasVoted && (
                          <div className="flex items-center gap-2 font-mono tabular-nums text-xs">
                            <span className="text-zinc-500 font-normal">
                              ({option.votes.toLocaleString()} votes)
                            </span>
                            <span className="font-bold text-indigo-700 dark:text-indigo-400 text-sm">
                              {percentage}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {!hasVoted && (
                <p className="text-[11px] text-zinc-400 mt-3 text-right">
                  Tap any option to cast your anonymous verified vote.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
