export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  category?: string;
}

export const COPYRIGHT_SCHOOL_100_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "If you give credit to the copyright owner in your video description, is it still copyright infringement to use their content without permission?",
    options: [
      "No, giving credit in the description always prevents copyright infringement.",
      "Yes, giving credit does not protect you from copyright infringement claims.",
      "No, as long as you add the phrase 'No copyright infringement intended'.",
      "Only if the video is monetized."
    ],
    correctAnswer: 1,
    explanation: "Giving credit to a copyright owner does not automatically give you the rights to use their copyrighted work without permission.",
    category: "Fair Use & Basics"
  },
  {
    id: 2,
    question: "What is Fair Use?",
    options: [
      "A legal doctrine that allows use of copyrighted material without permission under certain circumstances such as commentary, criticism, or news reporting.",
      "A feature in Videx that allows users to download any video for free.",
      "A license you can purchase from a creator to reuse up to 30 seconds of their music.",
      "A rule stating any video under 10 seconds is not subject to copyright."
    ],
    correctAnswer: 0,
    explanation: "Fair use is a legal exception that promotes freedom of expression by permitting the unlicensed use of copyright-protected works in specific contexts.",
    category: "Fair Use & Basics"
  },
  {
    id: 3,
    question: "Which of the following content can you freely upload to Videx without infringing someone else's copyright?",
    options: [
      "A music video downloaded from another platform with original audio.",
      "An entirely 100% original video, commentary, and soundtrack created and produced by you.",
      "A clip from a movie with your reaction emoji in the corner.",
      "A live sports broadcast captured from your television."
    ],
    correctAnswer: 1,
    explanation: "You own the copyright to original works you create, so you can upload them freely.",
    category: "Original Content"
  },
  {
    id: 4,
    question: "How many active copyright strikes result in the termination of a channel?",
    options: [
      "1 strike",
      "2 strikes",
      "3 strikes",
      "5 strikes"
    ],
    correctAnswer: 2,
    explanation: "Receiving 3 copyright strikes will lead to the termination of your channel and all associated accounts.",
    category: "Channel Strikes"
  },
  {
    id: 5,
    question: "How long do copyright strikes normally take to expire on Videx News?",
    options: [
      "24 hours",
      "30 days",
      "90 days",
      "They never expire"
    ],
    correctAnswer: 2,
    explanation: "Copyright strikes expire after 90 days, provided you complete the Videx Copyright School.",
    category: "Channel Strikes"
  },
  {
    id: 6,
    question: "If a video receives a Content ID claim, does it necessarily mean your channel has received a copyright penalty strike?",
    options: [
      "Yes, all claims immediately count as penalty strikes.",
      "No, a Content ID claim does not result in a strike; it typically allows rights holders to track or monetize the video.",
      "Yes, your account will be suspended for 7 days.",
      "Only if the audio clip exceeds 3 minutes."
    ],
    correctAnswer: 1,
    explanation: "Content ID claims do not inherently cause strikes on your channel unless the rights holder submits a formal DMCA takedown notice.",
    category: "Content ID"
  },
  {
    id: 7,
    question: "What should you do if you believe your video was removed due to a mistaken or fraudulent copyright takedown?",
    options: [
      "Re-upload the exact same video under a different title.",
      "Submit a counter-notification or reach out to the claimant for a retraction.",
      "Delete your entire channel and create a new one.",
      "File a police report."
    ],
    correctAnswer: 1,
    explanation: "If your video was removed by mistake or misidentification, you can submit a counter-notification or request a retraction.",
    category: "Disputes & Legal"
  },
  {
    id: 8,
    question: "Can purchasing a song on a music streaming service allow you to use that music as background music in your uploaded video?",
    options: [
      "Yes, purchasing a song gives you the commercial broadcast license.",
      "No, buying music grants personal listening rights only, not sync or distribution rights for video uploads.",
      "Yes, if the video is non-commercial.",
      "Yes, as long as you mention the artist."
    ],
    correctAnswer: 1,
    explanation: "Purchasing a song only grants personal listening rights; you still need permission or a synchronization license to use it in video broadcasts.",
    category: "Music Licensing"
  },
  {
    id: 9,
    question: "What is Public Domain content?",
    options: [
      "Content published on public social media sites.",
      "Creative materials not protected by intellectual property laws, which the public owns and can use without permission.",
      "Videos funded by government taxes.",
      "Any video that has reached over 1 million views."
    ],
    correctAnswer: 1,
    explanation: "Public domain works are creative materials whose copyright has expired or never existed, meaning anyone can use them without permission.",
    category: "Fair Use & Basics"
  },
  {
    id: 10,
    question: "What happens when you successfully complete Videx Policy & Copyright School after receiving an initial guidelines warning?",
    options: [
      "The warning remains forever on your account.",
      "Your channel is elevated to Verified status immediately.",
      "The warning will be set to expire automatically in 90 days.",
      "You receive $100 in creator ad credits."
    ],
    correctAnswer: 2,
    explanation: "Completing Policy School allows initial warnings to expire in 90 days, keeping your channel standing in good health.",
    category: "Channel Standing"
  }
];
