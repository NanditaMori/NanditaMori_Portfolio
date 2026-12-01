/* ============================================================================
 *  PORTFOLIO CONTENT
 *  ----------------------------------------------------------------------------
 *  Everything you'd normally update lives in this one file.
 *  Values in [SQUARE BRACKETS] or empty strings ('') are PLACEHOLDERS.
 *  - Empty `image` → a labelled placeholder box is shown instead.
 *  - Empty `github` / `demo` → that link is hidden.
 * ========================================================================== */

/* ---------- Personal details & links ---------- */
export const profile = {
  name: 'Nandita Mori',
  firstName: 'Nandita',
  lastName: 'Mori',
  intro:
    'Full-stack developer. I design the database, build the API and craft the screen on top, then make sure the whole thing flies.',
  status: 'Open to internships · 2026',

  email: 'nandita11032007@gmail.com',
  github: 'https://github.com/NanditaMori',
  linkedin: 'https://www.linkedin.com/in/nanditamori',

  // Optional photo path in /public (empty hides the photo block).
  photo: '',

  // To update the resume, replace /public/resume/Nandita_Mori_Resume.pdf (same name).
  resumeUrl: '/resume/Nandita_Mori_Resume.pdf',
  resumeFileName: 'Nandita_Mori_Resume.pdf',
};

/* ---------- Contact form ----------
 * Set VITE_CONTACT_FORM_ENDPOINT in a .env file (see .env.example) to a
 * Formspree (or compatible) endpoint. Without it, the form opens the visitor's
 * email app with the message pre-filled, addressed to profile.email. */
export const contactConfig = {
  endpoint: import.meta.env.VITE_CONTACT_FORM_ENDPOINT || '',
};

/* ---------- Navigation (also the plane's waypoints, in order) ---------- */
export const navLinks = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

/* ---------- Quick facts under the hero ---------- */
export const facts = [
  { label: 'Studying', value: 'Computer Engineering' },
  { label: 'University', value: 'Darshan University' },
  { label: 'Graduating', value: '2028' },
  { label: 'Currently', value: 'Teaching Assistant' },
];

/* ---------- About ---------- */
export const about = {
  headline: 'I like building the whole thing: the data model, the API and the screen people actually use.',
  paragraphs: [
    "I'm a Computer Engineering student working across React, Node and ASP.NET Core. I care about getting the database right before anything else, and I've built a machine-learning app end to end, from cleaning data to a live web interface.",
    'As a Teaching Assistant I guide students through web design, Java OOP and .NET labs. Explaining code every week makes me write code other people can follow.',
  ],
  strengths: [
    { title: 'Full-stack builds', detail: 'React, Node, ASP.NET Core APIs' },
    { title: 'Data that holds up', detail: 'SQL Server, MySQL, MongoDB' },
    { title: 'Clear communication', detail: 'A year of teaching labs' },
    { title: 'ML foundations', detail: 'Pandas, Scikit-learn' },
  ],
};

/* ---------- Skills ---------- */
export const skillGroups = [
  { title: 'Languages', skills: ['C', 'Java', 'Python', 'JavaScript'] },
  { title: 'Frontend', skills: ['React', 'Next.js', 'HTML5', 'CSS3', 'Bootstrap'] },
  { title: 'Backend', skills: ['Node.js', 'Express', 'NestJS', 'ASP.NET Core Web API'] },
  { title: 'Databases', skills: ['SQL Server', 'MySQL', 'MongoDB'] },
  { title: 'Practice', skills: ['Git & GitHub', 'Postman', 'REST APIs', 'DSA', 'OOP', 'DBMS', 'Testing', 'SDLC'] },
];

/* ---------- Experience ---------- */
export const experience = [
  {
    role: 'Teaching Assistant',
    org: 'Darshan University',
    period: '2025 – 2026',
    current: true,
    summary:
      'I guide students through practical labs and programming assignments, support their project work and help them debug until the concept clicks.',
    courses: [
      { name: 'Web Designing', detail: 'HTML5, CSS3, Bootstrap' },
      { name: 'OOP with Java', detail: 'Classes, inheritance, polymorphism' },
      { name: 'ASP.NET Core', detail: 'Building web APIs in .NET' },
    ],
  },
];

/* ---------- Projects ----------
 * featured: true → shown as a large case study (in this order).
 * Put screenshots in /public/projects/ and set `image: '/projects/file.png'`.
 * `stat` (optional) shows a big number on the card. */
export const projects = [
  {
    title: 'Projexa',
    category: 'Full stack · Web app',
    description:
      'Student projects lived in spreadsheets and group chats. Projexa puts them in one place: admins allocate projects, faculty review progress and students manage their tasks, each with their own permissions.',
    tech: ['React', 'ASP.NET Core API', 'EF Core', 'SQL Server', 'JWT'],
    image: '/projects/projexa.png',
    imageLabel: 'projexa / dashboard',
    github: 'https://github.com/NanditaMori/Projexa-StudentProjectManagementSystem',
    demo: '',
    featured: true,
  },
  {
    title: 'MentorConnect',
    category: 'MERN',
    description: 'Connects students with mentors for guidance and collaboration.',
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
    image: '/projects/mentorconnect.png',
    imageLabel: 'mentorconnect / portal',
    github: 'https://github.com/NanditaMori/MentorConnect-StudentMentoringManagementSystem',
    demo: '',
    featured: true,
  },
  {
    title: 'Bank Marketing Prediction',
    category: 'Machine learning · Live',
    description:
      'Banks call every customer and most say no. This logistic regression model predicts who is likely to subscribe, with data cleaning, EDA and feature engineering behind an interactive web app.',
    tech: ['Python', 'Pandas', 'NumPy', 'Scikit-learn'],
    image: '/projects/bank-marketing.png',
    imageLabel: 'bankmarketingproject-ml.onrender.com',
    github: 'https://github.com/NanditaMori/ML_BankMarketingCampaign_PredictionProject',
    demo: 'https://bankmarketingproject-ml.onrender.com/',
    featured: true,
  },
  {
    title: 'Attendance Tracker',
    category: 'Tool · Management app',
    description:
      'An attendance management app that makes taking attendance and keeping track of records simple and quick, so less time goes into paperwork and more into the class.',
    tech: ['HTML', 'CSS'],
    github: '',
    demo: '',
  },
  {
    title: 'Carpooling App',
    category: 'MERN',
    description: 'Matches people travelling similar routes so they can share a ride.',
    github: '',
    demo: '',
  },
  {
    title: 'IMDb Clone',
    category: 'React',
    description: 'Movie discovery with detail pages and easy browsing.',
    github: '',
    demo: '',
  },
];
