// Study hours are starter estimates for a first practical exercise, not time to mastery.
function skill(id, name, glyph, color, hours, why, task, url, optional = false) {
  return { id, name, glyph, color, hours, why, task, url, optional }
}

const git = skill('git', 'Git & GitHub', 'git', 'orange', 4,
  'Version control lets you experiment safely and explain a change to a reviewer.',
  'Create a branch, make two commits and open a pull request with a short summary.',
  'https://git-scm.com/book/en/v2', true)
const python = skill('python', 'Python', 'Py', 'blue', 12,
  'Python turns repeated data tasks into scripts you can run on new inputs.',
  'Write a function that counts job listings by city. Test it with an empty list.',
  'https://docs.python.org/3/tutorial/')
const pandas = skill('pandas', 'pandas', 'table', 'purple', 8,
  'Data frames let you inspect, clean and combine rows before drawing conclusions.',
  'Remove duplicate listings and count missing values in each column of a CSV.',
  'https://pandas.pydata.org/docs/getting_started/intro_tutorials/')
const sql = skill('sql', 'SQL', 'db', 'blue', 10,
  'SQL answers questions about related records without exporting entire tables.',
  'Join employers to jobs and return a count of openings for each employer.',
  'https://www.postgresql.org/docs/current/tutorial.html')
const plots = skill('plots', 'Visualization', 'bars', 'green', 6,
  'A well-labelled chart makes trends and outliers easier to spot.',
  'Plot openings by month with units, a title and a note about incomplete months.',
  'https://matplotlib.org/stable/tutorials/pyplot.html')
const docker = skill('docker', 'Docker', 'box', 'blue', 8,
  'Containers package an app with the dependencies it needs to run consistently.',
  'Build a small web app image, run it locally and check the mapped port.',
  'https://docs.docker.com/get-started/')
const actions = skill('actions', 'GitHub Actions', 'git', 'green', 6,
  'A repeatable workflow checks a change before a teammate merges it.',
  'Run your test suite on pull requests and inspect a deliberately failing test.',
  'https://docs.github.com/en/actions/get-started/quickstart')
const stats = skill('stats', 'Statistics', 'Σ', 'orange', 10,
  'Averages alone can hide variation and skew in a sample.',
  'Compare the mean and median of salaries before and after adding one outlier.',
  'https://www.openintro.org/book/os/')
const stage = (title, skills) => ({ title, skills })

export const roadmaps = [
  {
    id: 'frontend', name: 'Frontend Developer', icon: 'code',
    goal: 'Build accessible, responsive websites with React.',
    project: 'Build a job board with search, filters and a mobile layout. Show a useful message when a search has no results.',
    stages: [
      stage('Web foundations', [
        skill('html', 'HTML', 'html', 'orange', 6,
          'Semantic markup gives browsers and assistive tools a meaningful page structure.',
          'Mark up a job listing using a heading, a description and a labelled application form.',
          'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content'),
        skill('css', 'CSS', 'css', 'blue', 8,
          'CSS controls spacing, typography and how a layout adapts to different screens.',
          'Use Grid to turn three columns of job cards into one column on a phone.',
          'https://web.dev/learn/css/'),
        git,
      ]),
      stage('JavaScript essentials', [
        skill('js', 'JavaScript', 'JS', 'yellow', 16,
          'Events, functions and arrays power interactive search and filtering.',
          'Filter a list by keyword and sort the matches without changing the original list.',
          'https://javascript.info/'),
        skill('dom', 'DOM & events', 'tree', 'green', 5,
          'The DOM connects browser events to the content people see and use.',
          'Update a results count as someone types into a search field.',
          'https://javascript.info/document'),
        skill('fetch', 'Web APIs', 'braces', 'purple', 6,
          'A page that reads live listings needs to handle slow responses and failed requests.',
          'Load a local JSON file with fetch. Include loading, empty and error states.',
          'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch'),
      ]),
      stage('Building interfaces', [
        skill('react', 'React', 'atom', 'blue', 16,
          'Reusable components let a page share state across controls and results.',
          'Split a jobs page into a filter panel and reusable cards. Keep shared state in their parent.',
          'https://react.dev/learn'),
        skill('a11y', 'Accessibility', 'person', 'green', 5,
          'Keyboard access, clear names and visible focus make interfaces usable by more people.',
          'Navigate a modal with only a keyboard. Return focus to its trigger on close.',
          'https://www.w3.org/WAI/tutorials/'),
        skill('ts', 'TypeScript', 'TS', 'blue', 10,
          'Types can catch missing fields and unexpected values before the UI runs.',
          'Define a Job type with an optional salary and render a safe fallback.',
          'https://www.typescriptlang.org/docs/handbook/intro.html', true),
      ]),
      stage('Testing & delivery', [
        skill('testing', 'UI testing', 'check', 'green', 6,
          'Interaction tests catch regressions in common user journeys.',
          'Test that clearing a search restores every listing.',
          'https://testing-library.com/docs/react-testing-library/intro/'),
        skill('perf', 'Performance', 'bolt', 'yellow', 4,
          'Fast page loads help visitors on slower mobile connections.',
          'Measure load time, reduce the largest image and compare the new result.',
          'https://web.dev/learn/performance/', true),
        skill('deploy', 'Deployment', 'cloud', 'purple', 4,
          'A production build lets you share a working portfolio link.',
          'Build a sample app and check that refreshing a nested route still works on the host.',
          'https://vite.dev/guide/static-deploy.html'),
      ]),
    ],
  },
  {
    id: 'devops', name: 'DevOps Engineer', icon: 'infinity',
    goal: 'Automate builds, releases and monitoring for a web service.',
    project: 'Containerize a sample API, automate its tests and chart its response times. Document a rollback procedure.',
    stages: [
      stage('Systems basics', [
        skill('linux', 'Linux', 'terminal', 'green', 10,
          'Many servers run Linux. Knowing its file system and processes makes deployments easier to debug.',
          'Create a project directory and use the terminal to inspect a sample log file.',
          'https://ubuntu.com/tutorials/command-line-for-beginners'),
        skill('network', 'Networking', 'tree', 'blue', 8,
          'DNS, ports and HTTP explain how a request reaches a service.',
          'Draw the journey of a browser request to a locally hosted web app.',
          'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview'),
        { ...git, optional: false },
      ]),
      stage('Automation', [
        skill('bash', 'Bash', 'terminal', 'green', 6,
          'Scripts make repetitive setup steps easier to reproduce.',
          'Write a script that checks for required files and reports missing ones.',
          'https://www.gnu.org/software/bash/manual/bash.html'),
        { ...python, optional: true }, actions,
      ]),
      stage('Infrastructure', [
        docker,
        skill('k8s', 'Kubernetes', 'box', 'purple', 12,
          'Orchestration helps maintain the desired number of running application replicas.',
          'Use a local practice cluster to scale a sample deployment from one replica to two.',
          'https://kubernetes.io/docs/tutorials/kubernetes-basics/'),
        skill('iac', 'Terraform', 'braces', 'orange', 8,
          'Infrastructure as code makes environment changes reviewable.',
          'Use the local Docker tutorial to inspect a plan before creating a sample container.',
          'https://developer.hashicorp.com/terraform/tutorials/docker-get-started', true),
      ]),
      stage('Service reliability', [
        skill('metrics', 'Prometheus', 'bars', 'orange', 6,
          'Metrics show when service performance changes over time.',
          'Collect the request count of a local service and graph its rate.',
          'https://prometheus.io/docs/prometheus/latest/getting_started/'),
        skill('dash', 'Grafana', 'bars', 'yellow', 5,
          'Dashboards help teams compare latency and traffic during an incident.',
          'Create a dashboard with two panels using sample data.',
          'https://grafana.com/docs/grafana/latest/getting-started/', true),
        skill('sre', 'Reliability', 'check', 'green', 6,
          'A measurable service objective helps you decide when to investigate failures.',
          'Define an availability target for a demo API and write a short incident checklist.',
          'https://sre.google/sre-book/table-of-contents/'),
      ]),
    ],
  },
  {
    id: 'data', name: 'Data Analyst', icon: 'bars',
    goal: 'Turn raw data into charts and clear recommendations.',
    project: 'Compare internship demand across Sri Lankan districts with a sample dataset. Explain missing values and present two findings.',
    stages: [
      stage('Data foundations', [
        skill('sheets', 'Spreadsheets', 'table', 'green', 6,
          'Spreadsheets help you inspect small datasets and check calculations quickly.',
          'Create a pivot table of job openings by district and role.',
          'https://support.google.com/a/users/answer/9282959?hl=en'),
        stats, git,
      ]),
      stage('Querying data', [
        sql,
        skill('joins', 'Table joins', 'infinity', 'purple', 5,
          'Choosing the right join keeps important unmatched records in your analysis.',
          'Compare inner and left joins for employers without active jobs.',
          'https://www.postgresql.org/docs/current/tutorial-join.html'),
        skill('window', 'Window functions', 'braces', 'orange', 5,
          'Window functions calculate rankings without losing individual rows.',
          'Rank the three most common roles within each district.',
          'https://www.postgresql.org/docs/current/tutorial-window.html', true),
      ]),
      stage('Data preparation', [
        python, pandas,
        skill('checks', 'Data quality', 'check', 'green', 4,
          'Missing or inconsistent values can distort your results.',
          'Flag blank locations, duplicate IDs and posting dates in the future.',
          'https://pandas.pydata.org/docs/user_guide/missing_data.html'),
      ]),
      stage('Reporting insights', [
        plots,
        skill('bi', 'Power BI', 'bars', 'yellow', 8,
          'Interactive reports let readers explore a result by role and region.',
          'Create a local report with a region filter and a total that responds to it.',
          'https://learn.microsoft.com/en-us/training/powerplatform/power-bi/', true),
        skill('story', 'Data storytelling', 'book', 'purple', 4,
          'Decision makers need to understand the finding, its limits and the next action.',
          'Give a chart a takeaway title and explain one reason the result could change.',
          'https://www.datawrapper.de/blog'),
      ]),
    ],
  },
  {
    id: 'ml', name: 'Machine Learning', icon: 'chip',
    goal: 'Train, evaluate and share a first predictive model.',
    project: 'Predict a category for a sample job description. Compare your model to a majority baseline and explain errors on unseen data.',
    stages: [
      stage('Math & programming', [
        python, stats,
        skill('algebra', 'Linear algebra', 'Σ', 'purple', 10,
          'Vectors and matrices represent examples and model weights.',
          'Calculate a weighted score by hand and check it with a vector dot product.',
          'https://www.3blue1brown.com/topics/linear-algebra', true),
      ]),
      stage('Exploring data', [
        skill('numpy', 'NumPy', 'box', 'blue', 6,
          'Arrays make numerical transformations efficient and consistent.',
          'Compute column averages of a small matrix and subtract them from each row.',
          'https://numpy.org/doc/stable/user/absolute_beginners.html'),
        pandas, { ...plots, optional: true },
      ]),
      stage('Training models', [
        skill('split', 'Data splitting', 'tree', 'orange', 4,
          'Separating training and test data helps you estimate how a model handles new examples.',
          'Split a dataset before fitting any preprocessing and keep the test set untouched.',
          'https://scikit-learn.org/stable/common_pitfalls.html'),
        skill('fit', 'scikit-learn', 'braces', 'blue', 10,
          'A consistent training interface makes it easier to compare simple models.',
          'Train a classifier on the iris dataset and predict labels for unseen rows.',
          'https://scikit-learn.org/stable/getting_started.html'),
        skill('eval', 'Evaluation', 'bars', 'green', 6,
          'Precision and recall reveal mistakes that accuracy alone may hide.',
          'Compare a baseline and your classifier with a confusion matrix.',
          'https://scikit-learn.org/stable/modules/model_evaluation.html'),
      ]),
      stage('Sharing a model', [
        skill('pipeline', 'Pipelines', 'git', 'purple', 6,
          'A pipeline applies the same transformations to training and prediction inputs.',
          'Combine scaling and classification in one pipeline and evaluate it.',
          'https://scikit-learn.org/stable/modules/compose.html'),
        skill('demo', 'Streamlit', 'code', 'orange', 5,
          'A small demo lets a reviewer try a model without editing a notebook.',
          'Build a local form that displays a prediction and explains its limits.',
          'https://docs.streamlit.io/get-started'),
        { ...docker, optional: true },
      ]),
    ],
  },
]

// Reuse lessons by ID while keeping completion scoped to the chosen track.
const lessons = new Map(roadmaps.flatMap(t => t.stages.flatMap(s => s.skills.map(n => [n.id, n]))))
function lesson(id, name, hours, why, task, url) {
  return skill(id, name, 'book', 'purple', hours, why, task, url)
}
roadmaps.push(
  {
    id: 'backend', name: 'Backend Developer', icon: 'db',
    goal: 'Design a web API and persist job listings.',
    project: 'Build an API for browsing and saving jobs. Include validation, pagination and automated tests.',
    stages: [
      { title: 'Web services', skills: [
        lessons.get('js'),
        lesson('node','Node.js',8,'A runtime handles requests and asynchronous work.','Read a JSON file asynchronously and return its rows over HTTP.','https://nodejs.org/en/learn/getting-started/introduction-to-nodejs'),
        lesson('express','Express',6,'Routing connects requests to business logic.','Implement GET /jobs and return 404 for an unknown job ID.','https://expressjs.com/en/starter/hello-world.html')
      ] },
      { title: 'Storage and delivery', skills: [
        sql, lesson('mongo','MongoDB',8,'Documents can group a listing with its required skills.','Create a local collection and query open jobs by skill.','https://www.mongodb.com/docs/manual/crud/'), docker
      ] }
    ]
  },
  {
    id: 'qa', name: 'QA Engineer', icon: 'check',
    goal: 'Design test cases and automate checks for a web application.',
    project: 'Test the job search flow with valid, empty and conflicting filters. Attach a reproducible defect report.',
    stages: [
      { title: 'Testing basics', skills: [
        lesson('manual','Manual testing',4,'Boundary cases expose mistakes in form rules.','Write expected results for 0, 1, 50 and 51 skills in a profile.','https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Testing'),
        lessons.get('js'), lessons.get('testing')
      ] },
      { title: 'Automation', skills: [
        lesson('playwright','Playwright',6,'Browser checks reproduce user journeys.','Test a search and assert that clearing filters restores all listings.','https://playwright.dev/docs/intro'),
        lesson('postman','Postman',4,'API checks isolate server behaviour.','Check status and response shape for a local job search.','https://learning.postman.com/docs/getting-started/overview/'), actions
      ] }
    ]
  },
  {
    id: 'mobile', name: 'Mobile Developer', icon: 'code',
    goal: 'Build an accessible mobile job search experience.',
    project: 'Build a mobile shortlist with saved jobs, offline feedback and an accessible detail screen.',
    stages: [
      { title: 'Interface basics', skills: [lessons.get('js'), lessons.get('react'), lessons.get('ts')] },
      { title: 'Mobile experience', skills: [
        lesson('native','React Native',10,'Native components bring React interfaces to phones.','Render a scrollable list of job cards and open a detail view.','https://reactnative.dev/docs/getting-started'),
        lesson('expo','Expo',5,'A device preview helps catch layout problems early.','Preview the shortlist on a phone and check text scaling.','https://docs.expo.dev/tutorial/introduction/'), lessons.get('a11y')
      ] }
    ]
  },
  {
    id: 'engineering', name: 'Data Engineer', icon: 'table',
    goal: 'Prepare reliable datasets for reporting and analytics.',
    project: 'Import a CSV of openings daily, flag duplicates and publish a summary of data quality.',
    stages: [
      { title: 'Data preparation', skills: [python, sql, pandas] },
      { title: 'Reliable pipelines', skills: [
        lessons.get('checks'),
        lesson('spark','Apache Spark',8,'Distributed processing supports larger datasets.','Group a local dataset by employer and compare counts with SQL.','https://spark.apache.org/docs/latest/quick-start.html'),
        lesson('airflow','Apache Airflow',8,'Scheduled tasks make imports repeatable.','Define a workflow that validates a file before importing it.','https://airflow.apache.org/docs/apache-airflow/stable/tutorial/index.html')
      ] }
    ]
  }
)
