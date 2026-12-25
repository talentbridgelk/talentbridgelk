import dotenv from 'dotenv'
import mongoose from 'mongoose'
import Profile from './src/models/Profile.js'
import Job from './src/models/Job.js'
import Application from './src/models/Application.js'
import LearningResource from './src/models/LearningResource.js'
import Feedback from './src/models/Feedback.js'
import Faq from './src/models/Faq.js'
import CareerRoadmap from './src/models/CareerRoadmap.js'

dotenv.config()

const profilesSeed = [
  {
    userId: 'usr-student-kasun',
    role: 'student',
    email: 'kasun.silva@ousl.lk',
    name: 'Kasun Silva',
    degree: 'BSc (Hons) in Software Engineering',
    university: 'Open University of Sri Lanka',
    skills: ['React', 'JavaScript', 'Git', 'Tailwind CSS', 'HTML', 'CSS'],
    cvPath: 'usr-student-kasun/kasun-silva-cv.pdf',
    cvUrl: '',
    isVerified: true,
    isActive: true,
  },
  {
    userId: 'usr-student-nethmi',
    role: 'student',
    email: 'nethmi.perera@uom.lk',
    name: 'Nethmi Perera',
    degree: 'BSc Eng (Hons) in Computer Science & Engineering',
    university: 'University of Moratuwa',
    skills: ['Python Scripting', 'SQL', 'Excel', 'Machine Learning'],
    cvPath: 'usr-student-nethmi/nethmi-perera-cv.pdf',
    cvUrl: '',
    isVerified: true,
    isActive: true,
  },
  {
    userId: 'usr-student-dilshan',
    role: 'student',
    email: 'dilshan.fernando@sliit.lk',
    name: 'Dilshan Fernando',
    degree: 'BSc (Hons) in Information Technology',
    university: 'SLIIT',
    skills: ['Node.js', 'Express', 'MongoDB', 'Docker', 'Git'],
    cvPath: 'usr-student-dilshan/dilshan-fernando-cv.pdf',
    cvUrl: '',
    isVerified: true,
    isActive: true,
  },
  {
    userId: 'usr-employer-cloudnova',
    role: 'employer',
    email: 'careers@cloudnova.lk',
    name: 'Chaminda Jayawardena',
    companyName: 'CloudNova Lanka',
    industry: 'Cloud & Software Services',
    location: 'Colombo',
    registrationNo: 'PV-00198431',
    website: 'https://cloudnova.lk',
    isVerified: true,
    isActive: true,
  },
  {
    userId: 'usr-employer-insightlabs',
    role: 'employer',
    email: 'people@insightlabs.lk',
    name: 'Amaya Wijesinghe',
    companyName: 'Insight Labs',
    industry: 'Data & Analytics',
    location: 'Kandy',
    registrationNo: 'PV-00251044',
    website: 'https://insightlabs.lk',
    isVerified: false,
    isActive: true,
  },
  {
    userId: 'usr-admin-1',
    role: 'admin',
    email: 'admin@talentbridgelk.lk',
    name: 'Admin Operator',
    companyName: 'TalentBridgeLK',
    location: 'Colombo',
    isVerified: true,
    isActive: true,
  },
]

const jobsSeed = [
  {
    title: 'DevOps Engineer Intern',
    company: 'CloudNova Lanka',
    location: 'Colombo',
    category: 'DevOps Engineer',
    type: 'Internship',
    workMode: 'Hybrid',
    stipend: 'LKR 30,000 / month',
    duration: '6 months',
    deadline: new Date('2027-02-15'),
    openings: 2,
    overview: 'Work with the cloud infrastructure team to automate builds, containers, and deployment pipelines.',
    description: 'Practice containerized development, CI/CD workflows, Linux administration, and monitoring with an experienced engineering team.',
    responsibilities: [
      'Containerize Node.js and React services using Docker',
      'Maintain GitHub Actions build and test workflows',
      'Monitor application logs and staging environments',
    ],
    skills: ['Docker', 'Linux Fundamentals', 'Git', 'AWS Basics'],
    isOpen: true,
    postedBy: 'usr-employer-cloudnova',
  },
  {
    title: 'Data Analyst Intern',
    company: 'Insight Labs',
    location: 'Kandy',
    category: 'Data Analyst',
    type: 'Internship',
    workMode: 'On-site',
    stipend: 'LKR 25,000 / month',
    duration: '6 months',
    deadline: new Date('2027-02-20'),
    openings: 2,
    overview: 'Turn raw business datasets into clear dashboards and actionable insights.',
    description: 'Explore datasets, write SQL queries, clean spreadsheets, and learn how to communicate findings to stakeholders.',
    responsibilities: [
      'Clean and validate weekly operational CSV datasets',
      'Write SQL queries to generate KPI summaries',
      'Build interactive reports and charts for management',
    ],
    skills: ['Excel', 'SQL', 'Python Scripting'],
    isOpen: true,
    postedBy: 'usr-employer-insightlabs',
  },
  {
    title: 'Machine Learning Intern',
    company: 'Insight Labs',
    location: 'Remote',
    category: 'Machine Learning',
    type: 'Internship',
    workMode: 'Remote',
    stipend: 'LKR 35,000 / month',
    duration: '6 months',
    deadline: new Date('2027-03-01'),
    openings: 1,
    overview: 'Assist in preparing datasets, training baseline models, and evaluating predictions.',
    description: 'Learn end-to-end data preparation, model evaluation, and technical documentation in a remote-first team.',
    responsibilities: [
      'Preprocess and split datasets responsibly',
      'Benchmark scikit-learn baseline classifiers',
      'Document model metrics and error cases',
    ],
    skills: ['Python Scripting', 'SQL', 'Docker'],
    isOpen: true,
    postedBy: 'usr-employer-insightlabs',
  },
  {
    title: 'Frontend Developer Intern',
    company: 'CloudNova Lanka',
    location: 'Colombo',
    category: 'Frontend Developer',
    type: 'Internship',
    workMode: 'Hybrid',
    stipend: 'LKR 28,000 / month',
    duration: '6 months',
    deadline: new Date('2027-02-28'),
    openings: 3,
    overview: 'Build responsive, accessible React interfaces for Sri Lankan enterprise web apps.',
    description: 'Develop reusable React components styled with Tailwind CSS while learning modern accessibility and performance practices.',
    responsibilities: [
      'Implement responsive UI components in React and Tailwind CSS',
      'Integrate REST API endpoints with loading and error states',
      'Participate in pull request reviews using Git',
    ],
    skills: ['React', 'Tailwind CSS', 'Git'],
    isOpen: true,
    postedBy: 'usr-employer-cloudnova',
  },
  {
    title: 'Backend Node.js Intern',
    company: 'CloudNova Lanka',
    location: 'Remote',
    category: 'Backend Developer',
    type: 'Internship',
    workMode: 'Remote',
    stipend: 'LKR 30,000 / month',
    duration: '6 months',
    deadline: new Date('2027-03-10'),
    openings: 2,
    overview: 'Design and build REST APIs with Express and MongoDB.',
    description: 'Contribute to secure, well-structured backend services, Mongoose schemas, and automated API tests.',
    responsibilities: [
      'Build Express REST endpoints backed by MongoDB',
      'Implement validation and clean error handling',
      'Containerize backend services with Docker',
    ],
    skills: ['Node.js', 'Express', 'MongoDB', 'Git'],
    isOpen: true,
    postedBy: 'usr-employer-cloudnova',
  },
  {
    title: 'QA Automation Intern',
    company: 'Insight Labs',
    location: 'Kandy',
    category: 'Quality Assurance',
    type: 'Internship',
    workMode: 'On-site',
    stipend: 'LKR 24,000 / month',
    duration: '6 months',
    deadline: new Date('2027-03-15'),
    openings: 1,
    overview: 'Ensure software reliability through structured manual and automated testing.',
    description: 'Write repeatable test plans, automate smoke checks, and track defects closely with developers.',
    responsibilities: [
      'Author clear test cases from user stories',
      'Automate API and UI regression scripts',
      'Verify bug fixes and report release readiness',
    ],
    skills: ['Git', 'SQL', 'Linux Fundamentals', 'Python Scripting'],
    isOpen: true,
    postedBy: 'usr-employer-insightlabs',
  },
]

const learningResourcesSeed = [
  { skill: 'react', title: 'React Official Learn Guide', provider: 'Meta / react.dev', url: 'https://react.dev/learn', level: 'Beginner', estimatedHours: 16 },
  { skill: 'node.js', title: 'Introduction to Node.js', provider: 'OpenJS Foundation', url: 'https://nodejs.org/en/learn', level: 'Beginner', estimatedHours: 10 },
  { skill: 'docker', title: 'Get Started with Docker', provider: 'Docker Docs', url: 'https://docs.docker.com/get-started/', level: 'Beginner', estimatedHours: 8 },
  { skill: 'linux fundamentals', title: 'Command Line for Beginners', provider: 'Ubuntu Tutorials', url: 'https://ubuntu.com/tutorials/command-line-for-beginners', level: 'Beginner', estimatedHours: 10 },
  { skill: 'python scripting', title: 'The Python Tutorial', provider: 'Python.org', url: 'https://docs.python.org/3/tutorial/', level: 'Beginner', estimatedHours: 12 },
  { skill: 'sql', title: 'PostgreSQL SQL Tutorial', provider: 'PostgreSQL', url: 'https://www.postgresql.org/docs/current/tutorial.html', level: 'Beginner', estimatedHours: 10 },
  { skill: 'git', title: 'Pro Git Book', provider: 'git-scm.com', url: 'https://git-scm.com/book/en/v2', level: 'Beginner', estimatedHours: 4 },
  { skill: 'express', title: 'Express.js Getting Started', provider: 'Express.js', url: 'https://expressjs.com/en/starter/installing.html', level: 'Beginner', estimatedHours: 6 },
  { skill: 'mongodb', title: 'MongoDB Manual & Basics', provider: 'MongoDB University', url: 'https://www.mongodb.com/docs/manual/tutorial/getting-started/', level: 'Beginner', estimatedHours: 8 },
  { skill: 'excel', title: 'Spreadsheets & Pivot Tables Guide', provider: 'Google Workspace Learning', url: 'https://support.google.com/a/users/answer/9282959?hl=en', level: 'Beginner', estimatedHours: 6 },
  { skill: 'tailwind css', title: 'Tailwind CSS Documentation', provider: 'Tailwind Labs', url: 'https://tailwindcss.com/docs', level: 'Beginner', estimatedHours: 6 },
  { skill: 'aws basics', title: 'AWS Cloud Practitioner Essentials', provider: 'AWS Skill Builder', url: 'https://aws.amazon.com/training/digital/', level: 'Intermediate', estimatedHours: 12 },
  { skill: 'javascript', title: 'Modern JavaScript Tutorial', provider: 'javascript.info', url: 'https://javascript.info/', level: 'Beginner', estimatedHours: 16 },
  { skill: 'typescript', title: 'TypeScript Handbook', provider: 'Microsoft', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', level: 'Intermediate', estimatedHours: 10 },
]

const feedbackSeed = [
  {
    name: 'Kasun Silva',
    role: 'Student',
    universityOrCompany: 'Open University of Sri Lanka',
    rating: 5,
    message: 'TalentBridgeLK makes finding IT internships across Colombo and remote teams effortless. The skill-gap view showed me exactly what to learn next.',
    isFeatured: true,
  },
  {
    name: 'Nethmi Perera',
    role: 'Graduate',
    universityOrCompany: 'University of Moratuwa',
    rating: 5,
    message: 'The career roadmap feature is really helpful. It gives a clear breakdown of missing skills with official free resources.',
    isFeatured: true,
  },
  {
    name: 'Dilshan Fernando',
    role: 'Student',
    universityOrCompany: 'SLIIT',
    rating: 5,
    message: 'A clean, modern platform built specifically for Sri Lankan undergraduates looking for their first tech role.',
    isFeatured: true,
  },
  {
    name: 'Tharushi Jayawardena',
    role: 'Graduate',
    universityOrCompany: 'University of Colombo',
    rating: 4,
    message: 'I like how job searching, filtering by work mode, and career roadmaps live together in one place.',
    isFeatured: true,
  },
  {
    name: 'Chaminda Jayawardena',
    role: 'Employer',
    universityOrCompany: 'CloudNova Lanka',
    rating: 5,
    message: 'Posting internships and tracking shortlisted candidates is straightforward. The required skills tag really improves applicant quality.',
    isFeatured: true,
  },
  {
    name: 'Amaya Wijesinghe',
    role: 'Employer',
    universityOrCompany: 'Insight Labs',
    rating: 4,
    message: 'Great way to reach motivated final-year students from universities across Sri Lanka.',
    isFeatured: true,
  },
]

const faqsSeed = [
  {
    category: 'Students',
    order: 1,
    question: 'How do I create a student account?',
    answer: 'Choose Get started, register with your email and select the student role. After signing in, open your profile to add your degree, university, and skills.',
  },
  {
    category: 'Students',
    order: 2,
    question: 'How do I apply for an internship?',
    answer: 'Open a vacancy from the Jobs & Interns page and select Apply. You must be signed in and have a PDF CV (up to 2 MB) uploaded. You can only apply to each vacancy once.',
  },
  {
    category: 'Students',
    order: 3,
    question: 'How does the Career Roadmap work?',
    answer: 'We compare the skills on your profile with the skills a vacancy requires, then list what is missing with a learning link from our MongoDB resource catalog. It is rule-based, transparent, and ranked by job demand.',
  },
  {
    category: 'Employers',
    order: 1,
    question: 'How do I register and post a vacancy as an employer?',
    answer: 'Register with your company email and select the employer role. From the Employer Dashboard, enter the title, company, location, work mode, stipend, and required skills (comma separated), then submit.',
  },
  {
    category: 'Employers',
    order: 2,
    question: 'Can I see applicants for other employers’ jobs?',
    answer: 'No. Strict ownership enforcement ensures each employer only sees applications and CVs for vacancies they posted.',
  },
  {
    category: 'General',
    order: 1,
    question: 'Is TalentBridgeLK free for Sri Lankan students and graduates?',
    answer: 'Yes. Browsing internships, tracking skill gaps, exploring career roadmaps, and applying to opportunities are completely free for students and graduates.',
  },
]

const skill = (id, name, glyph, color, hours, why, task, url, optional = false) => ({
  id, name, glyph, color, hours, why, task, url, optional,
})

const gitSkill = skill('git', 'Git & GitHub', 'git', 'orange', 4,
  'Version control lets you experiment safely and explain a change to a reviewer.',
  'Create a branch, make two commits and open a pull request with a short summary.',
  'https://git-scm.com/book/en/v2', true)
const pythonSkill = skill('python', 'Python', 'Py', 'blue', 12,
  'Python turns repeated data tasks into scripts you can run on new inputs.',
  'Write a function that counts job listings by city. Test it with an empty list.',
  'https://docs.python.org/3/tutorial/')
const pandasSkill = skill('pandas', 'pandas', 'table', 'purple', 8,
  'Data frames let you inspect, clean and combine rows before drawing conclusions.',
  'Remove duplicate listings and count missing values in each column of a CSV.',
  'https://pandas.pydata.org/docs/getting_started/intro_tutorials/')
const sqlSkill = skill('sql', 'SQL', 'db', 'blue', 10,
  'SQL answers questions about related records without exporting entire tables.',
  'Join employers to jobs and return a count of openings for each employer.',
  'https://www.postgresql.org/docs/current/tutorial.html')
const plotsSkill = skill('plots', 'Visualization', 'bars', 'green', 6,
  'A well-labelled chart makes trends and outliers easier to spot.',
  'Plot openings by month with units, a title and a note about incomplete months.',
  'https://matplotlib.org/stable/tutorials/pyplot.html')
const dockerSkill = skill('docker', 'Docker', 'box', 'blue', 8,
  'Containers package an app with the dependencies it needs to run consistently.',
  'Build a small web app image, run it locally and check the mapped port.',
  'https://docs.docker.com/get-started/')
const statsSkill = skill('stats', 'Statistics', 'Σ', 'orange', 10,
  'Averages alone can hide variation and skew in a sample.',
  'Compare the mean and median of salaries before and after adding one outlier.',
  'https://www.openintro.org/book/os/')

const roadmapsSeed = [
  {
    id: 'frontend',
    name: 'Frontend Developer',
    icon: 'code',
    order: 1,
    goal: 'Build accessible, responsive websites with React.',
    project: 'Build a job board with search, filters and a mobile layout. Show a useful message when a search has no results.',
    stages: [
      {
        title: 'Web foundations',
        skills: [
          skill('html', 'HTML', 'html', 'orange', 6, 'Semantic markup gives browsers and assistive tools a meaningful page structure.', 'Mark up a job listing using a heading, a description and a labelled application form.', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content'),
          skill('css', 'CSS', 'css', 'blue', 8, 'CSS controls spacing, typography and how a layout adapts to different screens.', 'Use Grid to turn three columns of job cards into one column on a phone.', 'https://web.dev/learn/css/'),
          gitSkill,
        ],
      },
      {
        title: 'JavaScript essentials',
        skills: [
          skill('js', 'JavaScript', 'JS', 'yellow', 16, 'Events, functions and arrays power interactive search and filtering.', 'Filter a list by keyword and sort the matches without changing the original list.', 'https://javascript.info/'),
          skill('dom', 'DOM & events', 'tree', 'green', 5, 'The DOM connects browser events to the content people see and use.', 'Update a results count as someone types into a search field.', 'https://javascript.info/document'),
          skill('fetch', 'Web APIs', 'braces', 'purple', 6, 'A page that reads live listings needs to handle slow responses and failed requests.', 'Load live JSON with fetch. Include loading, empty and error states.', 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch'),
        ],
      },
      {
        title: 'Building interfaces',
        skills: [
          skill('react', 'React', 'atom', 'blue', 16, 'Reusable components let a page share state across controls and results.', 'Split a jobs page into a filter panel and reusable cards. Keep shared state in their parent.', 'https://react.dev/learn'),
          skill('a11y', 'Accessibility', 'person', 'green', 5, 'Keyboard access, clear names and visible focus make interfaces usable by more people.', 'Navigate a modal with only a keyboard. Return focus to its trigger on close.', 'https://www.w3.org/WAI/tutorials/'),
          skill('ts', 'TypeScript', 'TS', 'blue', 10, 'Types can catch missing fields and unexpected values before the UI runs.', 'Define a Job type with an optional salary and render a safe fallback.', 'https://www.typescriptlang.org/docs/handbook/intro.html', true),
        ],
      },
      {
        title: 'Testing & delivery',
        skills: [
          skill('testing', 'UI testing', 'check', 'green', 6, 'Interaction tests catch regressions in common user journeys.', 'Test that clearing a search restores every listing.', 'https://testing-library.com/docs/react-testing-library/intro/'),
          skill('perf', 'Performance', 'bolt', 'yellow', 4, 'Fast page loads help visitors on slower mobile connections.', 'Measure load time, reduce the largest image and compare the new result.', 'https://web.dev/learn/performance/', true),
          skill('deploy', 'Deployment', 'cloud', 'purple', 4, 'A production build lets you share a working portfolio link.', 'Build a sample app and check that refreshing a nested route still works on the host.', 'https://vite.dev/guide/static-deploy.html'),
        ],
      },
    ],
  },
  {
    id: 'devops',
    name: 'DevOps Engineer',
    icon: 'infinity',
    order: 2,
    goal: 'Automate builds, releases and monitoring for a web service.',
    project: 'Containerize a sample API, automate its tests and chart its response times. Document a rollback procedure.',
    stages: [
      {
        title: 'Systems basics',
        skills: [
          skill('linux', 'Linux', 'terminal', 'green', 10, 'Many servers run Linux. Knowing its file system and processes makes deployments easier to debug.', 'Create a project directory and use the terminal to inspect a sample log file.', 'https://ubuntu.com/tutorials/command-line-for-beginners'),
          skill('network', 'Networking', 'tree', 'blue', 8, 'DNS, ports and HTTP explain how a request reaches a service.', 'Draw the journey of a browser request to a locally hosted web app.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview'),
          { ...gitSkill, optional: false },
        ],
      },
      {
        title: 'Automation',
        skills: [
          skill('bash', 'Bash', 'terminal', 'green', 6, 'Scripts make repetitive setup steps easier to reproduce.', 'Write a script that checks for required files and reports missing ones.', 'https://www.gnu.org/software/bash/manual/bash.html'),
          { ...pythonSkill, optional: true },
          skill('actions', 'GitHub Actions', 'git', 'green', 6, 'A repeatable workflow checks a change before a teammate merges it.', 'Run your test suite on pull requests and inspect a deliberately failing test.', 'https://docs.github.com/en/actions/get-started/quickstart'),
        ],
      },
      {
        title: 'Infrastructure',
        skills: [
          dockerSkill,
          skill('k8s', 'Kubernetes', 'box', 'purple', 12, 'Orchestration helps maintain the desired number of running application replicas.', 'Use a local practice cluster to scale a sample deployment from one replica to two.', 'https://kubernetes.io/docs/tutorials/kubernetes-basics/'),
          skill('iac', 'Terraform', 'braces', 'orange', 8, 'Infrastructure as code makes environment changes reviewable.', 'Use the local Docker tutorial to inspect a plan before creating a sample container.', 'https://developer.hashicorp.com/terraform/tutorials/docker-get-started', true),
        ],
      },
      {
        title: 'Service reliability',
        skills: [
          skill('metrics', 'Prometheus', 'bars', 'orange', 6, 'Metrics show when service performance changes over time.', 'Collect the request count of a local service and graph its rate.', 'https://prometheus.io/docs/prometheus/latest/getting_started/'),
          skill('dash', 'Grafana', 'bars', 'yellow', 5, 'Dashboards help teams compare latency and traffic during an incident.', 'Create a dashboard with two panels using sample data.', 'https://grafana.com/docs/grafana/latest/getting-started/', true),
          skill('sre', 'Reliability', 'check', 'green', 6, 'A measurable service objective helps you decide when to investigate failures.', 'Define an availability target for a demo API and write a short incident checklist.', 'https://sre.google/sre-book/table-of-contents/'),
        ],
      },
    ],
  },
  {
    id: 'data',
    name: 'Data Analyst',
    icon: 'bars',
    order: 3,
    goal: 'Turn raw data into charts and clear recommendations.',
    project: 'Compare internship demand across Sri Lankan districts with a sample dataset. Explain missing values and present two findings.',
    stages: [
      {
        title: 'Data foundations',
        skills: [
          skill('sheets', 'Spreadsheets', 'table', 'green', 6, 'Spreadsheets help you inspect small datasets and check calculations quickly.', 'Create a pivot table of job openings by district and role.', 'https://support.google.com/a/users/answer/9282959?hl=en'),
          statsSkill,
          gitSkill,
        ],
      },
      {
        title: 'Querying data',
        skills: [
          sqlSkill,
          skill('joins', 'Table joins', 'infinity', 'purple', 5, 'Choosing the right join keeps important unmatched records in your analysis.', 'Compare inner and left joins for employers without active jobs.', 'https://www.postgresql.org/docs/current/tutorial-join.html'),
          skill('window', 'Window functions', 'braces', 'orange', 5, 'Window functions calculate rankings without losing individual rows.', 'Rank the three most common roles within each district.', 'https://www.postgresql.org/docs/current/tutorial-window.html', true),
        ],
      },
      {
        title: 'Data preparation',
        skills: [
          pythonSkill,
          pandasSkill,
          skill('checks', 'Data quality', 'check', 'green', 4, 'Missing or inconsistent values can distort your results.', 'Flag blank locations, duplicate IDs and posting dates in the future.', 'https://pandas.pydata.org/docs/user_guide/missing_data.html'),
        ],
      },
      {
        title: 'Reporting insights',
        skills: [
          plotsSkill,
          skill('bi', 'Power BI', 'bars', 'yellow', 8, 'Interactive reports let readers explore a result by role and region.', 'Create a local report with a region filter and a total that responds to it.', 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi/', true),
          skill('story', 'Data storytelling', 'book', 'purple', 4, 'Decision makers need to understand the finding, its limits and the next action.', 'Give a chart a takeaway title and explain one reason the result could change.', 'https://www.datawrapper.de/blog'),
        ],
      },
    ],
  },
  {
    id: 'ml',
    name: 'Machine Learning',
    icon: 'chip',
    order: 4,
    goal: 'Train, evaluate and share a first predictive model.',
    project: 'Predict a category for a sample job description. Compare your model to a majority baseline and explain errors on unseen data.',
    stages: [
      {
        title: 'Math & programming',
        skills: [
          pythonSkill,
          statsSkill,
          skill('algebra', 'Linear algebra', 'Σ', 'purple', 10, 'Vectors and matrices represent examples and model weights.', 'Calculate a weighted score by hand and check it with a vector dot product.', 'https://www.3blue1brown.com/topics/linear-algebra', true),
        ],
      },
      {
        title: 'Exploring data',
        skills: [
          skill('numpy', 'NumPy', 'box', 'blue', 6, 'Arrays make numerical transformations efficient and consistent.', 'Compute column averages of a small matrix and subtract them from each row.', 'https://numpy.org/doc/stable/user/absolute_beginners.html'),
          pandasSkill,
          { ...plotsSkill, optional: true },
        ],
      },
      {
        title: 'Training models',
        skills: [
          skill('split', 'Data splitting', 'tree', 'orange', 4, 'Separating training and test data helps you estimate how a model handles new examples.', 'Split a dataset before fitting any preprocessing and keep the test set untouched.', 'https://scikit-learn.org/stable/common_pitfalls.html'),
          skill('fit', 'scikit-learn', 'braces', 'blue', 10, 'A consistent training interface makes it easier to compare simple models.', 'Train a classifier on the iris dataset and predict labels for unseen rows.', 'https://scikit-learn.org/stable/getting_started.html'),
          skill('eval', 'Evaluation', 'bars', 'green', 6, 'Precision and recall reveal mistakes that accuracy alone may hide.', 'Compare a baseline and your classifier with a confusion matrix.', 'https://scikit-learn.org/stable/modules/model_evaluation.html'),
        ],
      },
      {
        title: 'Sharing a model',
        skills: [
          skill('pipeline', 'Pipelines', 'git', 'purple', 6, 'A pipeline applies the same transformations to training and prediction inputs.', 'Combine scaling and classification in one pipeline and evaluate it.', 'https://scikit-learn.org/stable/modules/compose.html'),
          skill('demo', 'Streamlit', 'code', 'orange', 5, 'A small demo lets a reviewer try a model without editing a notebook.', 'Build a local form that displays a prediction and explains its limits.', 'https://docs.streamlit.io/get-started'),
          { ...dockerSkill, optional: true },
        ],
      },
    ],
  },
]

async function runSeed() {
  const uri = process.env.MONGO_URI
  if (!uri || uri.includes('<db_password>') || uri.includes('<password>')) {
    console.error('[seed] ERROR: Please set a valid MONGO_URI (with your real password) in Server/.env before running npm run seed.')
    process.exit(1)
  }

  await mongoose.connect(uri)
  console.log('[seed] Connected to MongoDB.')

  try {
    // 1. Profiles (upsert by userId)
    for (const p of profilesSeed) {
      await Profile.updateOne({ userId: p.userId }, { $set: p }, { upsert: true })
    }

    // 2. Jobs (upsert by title + company + postedBy)
    const jobDocs = []
    for (const j of jobsSeed) {
      const doc = await Job.findOneAndUpdate(
        { title: j.title, company: j.company, postedBy: j.postedBy },
        { $set: j },
        { upsert: true, new: true }
      )
      jobDocs.push(doc)
    }

    // 3. Applications (upsert by compound key { job, studentId })
    const byTitle = (t) => jobDocs.find((j) => j.title === t)?._id
    const studentMap = Object.fromEntries(profilesSeed.filter((p) => p.role === 'student').map((p) => [p.userId, p]))

    const applicationsSeed = [
      { jobTitle: 'Frontend Developer Intern', studentId: 'usr-student-kasun', status: 'Shortlisted' },
      { jobTitle: 'Backend Node.js Intern', studentId: 'usr-student-kasun', status: 'Pending' },
      { jobTitle: 'Data Analyst Intern', studentId: 'usr-student-nethmi', status: 'Shortlisted' },
      { jobTitle: 'Machine Learning Intern', studentId: 'usr-student-nethmi', status: 'Pending' },
      { jobTitle: 'QA Automation Intern', studentId: 'usr-student-nethmi', status: 'Rejected' },
      { jobTitle: 'DevOps Engineer Intern', studentId: 'usr-student-dilshan', status: 'Shortlisted' },
      { jobTitle: 'Backend Node.js Intern', studentId: 'usr-student-dilshan', status: 'Pending' },
    ]

    let applicationCount = 0
    for (const a of applicationsSeed) {
      const jobId = byTitle(a.jobTitle)
      const student = studentMap[a.studentId]
      if (!jobId || !student) continue
      await Application.updateOne(
        { job: jobId, studentId: student.userId },
        {
          $set: {
            studentEmail: student.email,
            studentName: student.name,
            university: student.university,
            resumePath: student.cvPath,
            resumeLink: student.cvUrl || '',
            status: a.status,
          },
        },
        { upsert: true }
      )
      applicationCount += 1
    }

    // 4. LearningResources (upsert by lowercase skill)
    for (const r of learningResourcesSeed) {
      await LearningResource.updateOne({ skill: r.skill.toLowerCase() }, { $set: r }, { upsert: true })
    }

    // 5. Feedback (upsert by name + message)
    for (const f of feedbackSeed) {
      await Feedback.updateOne({ name: f.name, message: f.message }, { $set: f }, { upsert: true })
    }

    // 6. FAQs (upsert by category + question)
    for (const q of faqsSeed) {
      await Faq.updateOne({ category: q.category, question: q.question }, { $set: q }, { upsert: true })
    }

    // 7. CareerRoadmaps (upsert by id)
    for (const rm of roadmapsSeed) {
      await CareerRoadmap.updateOne({ id: rm.id }, { $set: rm }, { upsert: true })
    }

    console.log('[seed] Completed successfully (idempotent upserts):')
    console.log(`  - Profiles:          ${await Profile.countDocuments()} total (${profilesSeed.length} seeded)`)
    console.log(`  - Jobs:              ${await Job.countDocuments()} total (${jobDocs.length} seeded)`)
    console.log(`  - Applications:      ${await Application.countDocuments()} total (${applicationCount} seeded)`)
    console.log(`  - LearningResources: ${await LearningResource.countDocuments()} total (${learningResourcesSeed.length} seeded)`)
    console.log(`  - Feedback:          ${await Feedback.countDocuments()} total (${feedbackSeed.length} seeded)`)
    console.log(`  - Faqs:              ${await Faq.countDocuments()} total (${faqsSeed.length} seeded)`)
    console.log(`  - CareerRoadmaps:    ${await CareerRoadmap.countDocuments()} total (${roadmapsSeed.length} seeded)`)
  } finally {
    await mongoose.connection.close()
    console.log('[seed] MongoDB connection closed.')
  }
}

runSeed().catch((err) => {
  console.error('[seed] Failed:', err.message)
  process.exit(1)
})
