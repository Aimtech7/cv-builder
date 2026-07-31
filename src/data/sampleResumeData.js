/**
 * Fictional Sample Resume Data for Template Gallery & Previews
 * Representative sample data for Jordan Morgan, Senior Software Architect
 */

export const SAMPLE_RESUME_DATA = {
  documentId: 'sample-resume-jordan-morgan',
  resumeId: 'sample-resume-jordan-morgan',
  title: 'Senior Software Engineer Resume',
  targetJobTitle: 'Principal Software Architect',
  templateId: 'modern-edge',
  userEmail: 'jordan.morgan@example.com',
  userName: 'Jordan Morgan',
  status: 'COMPLETE',
  themeColor: '#4f46e5',
  designSettings: {
    themeColor: '#4f46e5',
    fontFamily: 'sans',
    pageSize: 'A4',
    sectionSpacing: 'normal',
    lineSpacing: 'normal',
  },
  sectionOrder: [
    'personalDetail',
    'summery',
    'experience',
    'education',
    'skills',
    'projects',
    'certifications',
    'languages',
    'awards',
    'volunteer',
    'publications',
    'references',
    'interests',
    'customSections',
  ],
  hiddenSections: {},

  // Personal Info
  firstName: 'Jordan',
  lastName: 'Morgan',
  jobTitle: 'Principal Software Architect',
  email: 'jordan.morgan@example.com',
  phone: '+1 (555) 234-5678',
  address: '742 Evergreen Terrace',
  city: 'San Francisco',
  country: 'United States',
  postalCode: '94107',
  profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  linkedin: 'https://linkedin.com/in/jordan-morgan-sample',
  github: 'https://github.com/jordan-morgan-sample',
  portfolio: 'https://jordanmorgan.dev',
  otherLink: 'https://twitter.com/jordan_morgan_tech',

  // Summary
  summery:
    'Results-driven Senior Software Architect with 8+ years of experience leading cross-functional teams in designing scalable microservices, high-throughput cloud platforms, and responsive web applications. Expert in React, Node.js, TypeScript, and cloud-native architecture on AWS and GCP. Passionate about system performance, developer productivity, and elegant user interfaces.',

  // Experience
  experience: [
    {
      id: 'exp_1',
      title: 'Principal Software Architect',
      companyName: 'Apex Cloud Solutions',
      city: 'San Francisco',
      country: 'USA',
      startDate: '2022-03',
      endDate: '',
      currentlyWorking: true,
      workSummery:
        'Architected high-scale web platform supporting 2M+ active daily users with 99.99% uptime. Led a team of 14 engineers in migrating monolithic codebase to cloud-native microservices, reducing infrastructure cost by 32%. Established CI/CD pipelines, automated testing workflows, and engineering design patterns across product teams.',
    },
    {
      id: 'exp_2',
      title: 'Senior Full Stack Developer',
      companyName: 'Nexus Interactive Systems',
      city: 'San Jose',
      country: 'USA',
      startDate: '2019-06',
      endDate: '2022-02',
      currentlyWorking: false,
      workSummery:
        'Developed real-time analytics dashboards using React, GraphQL, and Node.js. Optimized frontend bundle size by 45% and reduced core Web Vitals page load time to under 1.2s. Mentored junior developers, conducted code reviews, and implemented design systems adopted by 6 product squads.',
    },
    {
      id: 'exp_3',
      title: 'Frontend Software Engineer',
      companyName: 'Vanguard Tech Labs',
      city: 'Austin',
      country: 'USA',
      startDate: '2017-08',
      endDate: '2019-05',
      currentlyWorking: false,
      workSummery:
        'Built accessible, responsive web interfaces using modern React, Redux, and Tailwind CSS. Integrated REST APIs, state management, and internationalization for international clients in fintech and healthcare.',
    },
  ],
  Experience: [
    {
      id: 'exp_1',
      title: 'Principal Software Architect',
      companyName: 'Apex Cloud Solutions',
      city: 'San Francisco',
      country: 'USA',
      startDate: '2022-03',
      endDate: '',
      currentlyWorking: true,
      workSummery:
        'Architected high-scale web platform supporting 2M+ active daily users with 99.99% uptime. Led a team of 14 engineers in migrating monolithic codebase to cloud-native microservices, reducing infrastructure cost by 32%. Established CI/CD pipelines, automated testing workflows, and engineering design patterns across product teams.',
    },
    {
      id: 'exp_2',
      title: 'Senior Full Stack Developer',
      companyName: 'Nexus Interactive Systems',
      city: 'San Jose',
      country: 'USA',
      startDate: '2019-06',
      endDate: '2022-02',
      currentlyWorking: false,
      workSummery:
        'Developed real-time analytics dashboards using React, GraphQL, and Node.js. Optimized frontend bundle size by 45% and reduced core Web Vitals page load time to under 1.2s. Mentored junior developers, conducted code reviews, and implemented design systems adopted by 6 product squads.',
    },
  ],

  // Education
  education: [
    {
      id: 'edu_1',
      universityName: 'Stanford University',
      degree: 'Master of Science',
      major: 'Computer Science & Distributed Systems',
      city: 'Stanford',
      country: 'USA',
      startDate: '2015-09',
      endDate: '2017-06',
      currentlyStudying: false,
      grade: '3.92 GPA',
      description: 'Specialized in distributed cloud storage systems, algorithm optimization, and software design.',
    },
    {
      id: 'edu_2',
      universityName: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      major: 'Software Engineering',
      city: 'Berkeley',
      country: 'USA',
      startDate: '2011-08',
      endDate: '2015-05',
      currentlyStudying: false,
      grade: 'Graduated Magna Cum Laude',
      description: 'President of Computer Science Society, Dean’s Honor List all semesters.',
    },
  ],

  // Skills
  skills: [
    { id: 'skl_1', name: 'React & Next.js', rating: 5, level: 'Expert' },
    { id: 'skl_2', name: 'TypeScript & JavaScript', rating: 5, level: 'Expert' },
    { id: 'skl_3', name: 'Node.js & Express', rating: 5, level: 'Expert' },
    { id: 'skl_4', name: 'Cloud Architecture (AWS / GCP)', rating: 4, level: 'Advanced' },
    { id: 'skl_5', name: 'GraphQL & REST APIs', rating: 5, level: 'Expert' },
    { id: 'skl_6', name: 'PostgreSQL & MongoDB', rating: 4, level: 'Advanced' },
    { id: 'skl_7', name: 'Docker & Kubernetes', rating: 4, level: 'Advanced' },
    { id: 'skl_8', name: 'System Design & CI/CD', rating: 5, level: 'Expert' },
  ],

  // Projects
  projects: [
    {
      id: 'prj_1',
      title: 'OmniStream Analytics Engine',
      role: 'Lead Architect',
      description:
        'Open-source distributed streaming platform capable of processing 100k events/sec. Implemented zero-copy memory buffers and custom React dashboards.',
      techStack: 'TypeScript, React, Node.js, Kafka, Redis, WebSockets',
      projectUrl: 'https://github.com/jordan-morgan-sample/omnistream',
      repoUrl: 'https://github.com/jordan-morgan-sample/omnistream',
      startDate: '2023-01',
      endDate: '2023-08',
    },
    {
      id: 'prj_2',
      title: 'Cloud Canvas Design System',
      role: 'Creator & Maintainer',
      description:
        'Accessible, head-less UI component toolkit built with Tailwind CSS and Radix primitives, used by over 12,000 developers worldwide.',
      techStack: 'React, Tailwind CSS, Storybook, Vite',
      projectUrl: 'https://cloudcanvas-ui.example.com',
      repoUrl: 'https://github.com/jordan-morgan-sample/cloudcanvas',
      startDate: '2022-04',
      endDate: '2022-11',
    },
  ],

  // Certifications
  certifications: [
    {
      id: 'crt_1',
      name: 'AWS Certified Solutions Architect – Professional',
      issuer: 'Amazon Web Services',
      issueDate: '2022-05',
      expiryDate: '2025-05',
      doesNotExpire: false,
      credentialId: 'AWS-PSA-994821',
      credentialUrl: 'https://aws.amazon.com/verification',
    },
    {
      id: 'crt_2',
      name: 'Google Cloud Professional Cloud Architect',
      issuer: 'Google Cloud Platform',
      issueDate: '2021-11',
      expiryDate: '',
      doesNotExpire: true,
      credentialId: 'GCP-PCA-441209',
      credentialUrl: 'https://cloud.google.com/certification',
    },
  ],

  // Languages
  languages: [
    { id: 'lng_1', name: 'English', proficiency: 'Native / Bilingual' },
    { id: 'lng_2', name: 'Spanish', proficiency: 'Professional Working' },
    { id: 'lng_3', name: 'German', proficiency: 'Elementary' },
  ],

  // Awards
  awards: [
    {
      id: 'awd_1',
      title: 'Innovator of the Year Award',
      issuer: 'Apex Cloud Systems',
      date: '2023-12',
      description: 'Awarded for architecture leadership in cloud cost optimization and core streaming infrastructure.',
    },
    {
      id: 'awd_2',
      title: 'Best Technical Paper – Hackathon 2021',
      issuer: 'Silicon Valley Tech Summit',
      date: '2021-10',
      description: 'First place out of 120 global engineering teams for real-time collaborative state management.',
    },
  ],

  // Volunteer
  volunteer: [
    {
      id: 'vol_1',
      organization: 'Code for America',
      role: 'Volunteer Engineering Mentor',
      location: 'San Francisco, CA',
      startDate: '2020-01',
      endDate: '',
      currentlyVolunteering: true,
      description: 'Teaching web software development principles to underrepresented tech students.',
    },
  ],

  // Publications
  publications: [
    {
      id: 'pub_1',
      title: 'Architecting Resilient Real-Time Micro Frontends',
      publisher: 'IEEE Software Engineering Journal',
      publicationDate: '2023-04',
      url: 'https://ieee.org/publications/sample-jordan-morgan',
      description: 'A comprehensive study on performance isolation and state synchronization in web apps.',
    },
  ],

  // References
  references: [
    {
      id: 'ref_1',
      name: 'Dr. Evelyn Vance',
      jobTitle: 'VP of Engineering',
      company: 'Apex Cloud Solutions',
      email: 'e.vance@apexcloud.example.com',
      phone: '+1 (555) 888-9900',
      relationship: 'Direct Manager (3 years)',
      textOnly: false,
    },
    {
      id: 'ref_2',
      name: 'References available upon request',
      textOnly: true,
    },
  ],

  // Interests
  interests: [
    { id: 'int_1', name: 'Open Source Software' },
    { id: 'int_2', name: 'Distributed Systems' },
    { id: 'int_3', name: 'Marathon Running' },
    { id: 'int_4', name: 'Chess & Logic Puzzles' },
  ],

  // Custom Sections
  customSections: [
    {
      id: 'cst_1',
      sectionTitle: 'Patents & Innovations',
      entries: [
        {
          id: 'cste_1',
          title: 'Distributed Event Queue Memory Optimization (US Patent #10,942,881)',
          subtitle: 'Co-Inventor',
          date: 'Issued Mar 2022',
          description: 'Patent for predictive memory caching in streaming data brokers.',
        },
      ],
    },
  ],
};
